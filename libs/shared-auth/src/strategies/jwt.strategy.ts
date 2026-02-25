import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { jwtConstants } from '../constants/auth.constants';


function cookieExtractor(req: any) {
  return req?.cookies?.access_token || null;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
  ) {

    const secretOrKey = configService.get<string>('JWT_PUBLIC_KEY') || configService.get<string>('JWT_SECRET') || jwtConstants.secret;
    if (!secretOrKey) {
      throw new Error('JWT_SECRET or JWT_PUBLIC_KEY is missing');
    }
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        cookieExtractor,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: secretOrKey,
    });
  }

  async validate(payload: any) {
    return {
      id: payload.sub,
      username: payload.username,
      email: payload.email,
      role: payload.role,
      tenantId: payload.tenantId,
      tenantName: payload.tenantName,
      tenantSubdomain: payload.tenantSubdomain,
      branchId: payload.branchId,
      branchName: payload.branchName,
      type: payload.type,
    };
  }
}