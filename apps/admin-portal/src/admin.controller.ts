import { Controller, Get, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';

@Controller()
export class AdminController {
  @Get()
  root(@Req() req: Request, @Res() res: Response) {
    const token = req.cookies?.access_token;

    if (!token) {
      return res.redirect('/login');
    }

    return res.redirect('/dashboard');
  }
}