import axios from 'axios';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AuthService {
  private base = process.env.AUTH_SERVICE_URL!;

  async login(email: string, password: string, subdomain?: string) {
    const { data } = await axios.post(`${this.base}/auth/login`, {
      email,
      password,
      subdomain,
    });
    return data; // { accessToken, refreshToken, user }
  }
  async refresh(refreshToken: string) {
    const { data } = await axios.post(
      `${this.base}/auth/refresh`,
      {},
      { headers: { Authorization: `Bearer ${refreshToken}` } },
    );
    return data; // { accessToken, refreshToken }
  }
}