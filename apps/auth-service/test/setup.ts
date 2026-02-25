import { exec } from 'child_process';
import { promisify } from 'util';
import { TestDatabase } from '@cafecloud/shared-database';

const execAsync = promisify(exec);

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-secret';
  process.env.DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/cafecloud_test';

  // Run migrations
  await execAsync('npx prisma migrate deploy --schema=libs/shared-database/prisma/schema.prisma');

  // Setup database connection
  await TestDatabase.setup();
  await TestDatabase.cleanup();
});

afterAll(async () => {
  await TestDatabase.teardown();
});