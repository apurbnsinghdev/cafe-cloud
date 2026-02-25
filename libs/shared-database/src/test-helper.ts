import { PrismaService } from './prisma.service';

export class TestDatabase {
  private static prisma: PrismaService;

  static async setup() {
    this.prisma = new PrismaService();
    await this.prisma.$connect();
    return this.prisma;
  }

  static async cleanup() {
    if (!this.prisma) return;

    const tablenames = await this.prisma.$queryRaw<
      Array<{ tablename: string }>
    >`SELECT tablename FROM pg_tables WHERE schemaname='public'`;

    for (const { tablename } of tablenames) {
      if (tablename !== '_prisma_migrations') {
        await this.prisma.$executeRawUnsafe(`TRUNCATE TABLE "${tablename}" CASCADE;`);
      }
    }
  }

  static async teardown() {
    if (this.prisma) {
      await this.prisma.$disconnect();
    }
  }
}