import { NestFactory } from '@nestjs/core';
import session from 'express-session';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import * as HBS from 'hbs';
import cookieParser from 'cookie-parser';
import { AdminModule } from './admin.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(
    AdminModule,
  );
  const viewsPath = join(__dirname, 'views');
  const partialsPath = join(viewsPath, '/partials');
  const publicPath = join(__dirname, 'public');

  app.useStaticAssets(publicPath);
  app.setBaseViewsDir(viewsPath);
  app.setViewEngine('hbs');
  const hbs: any = (HBS as any).default || HBS;
  hbs.registerPartials(partialsPath);

  // Middleware
  app.use(cookieParser());

  app.use(session({
    secret: process.env.SESSION_SECRET || 'default-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: process.env.NODE_ENV === 'production' },
  }));  

  const port = process.env.ADMIN_SERVICE_PORT || 3001;
  await app.listen(port);
  console.log(`Admin Portal running on http://localhost:${port}`);
}
bootstrap();