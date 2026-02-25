import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../constants/auth.constants';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean>{

    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest();
    const user = req.user;

    const tenantId = user.tenantId || req.headers['x-tenant-id'] || req.params.tenantId || req.body.tenantId || req.query.tenantId;
    if (!tenantId) {
      throw new ForbiddenException('Tenant not found in token');
    }

    // Super admin can do anything
    if (user.role === 'super_admin') {
      return true;
    }

    const headerSubdomain = (req.headers['x-subdomain'] as string | undefined)?.toLowerCase();
    const tokenSubdomain = (user?.tenantSubdomain as string | undefined)?.toLowerCase();

    if (headerSubdomain && tokenSubdomain && headerSubdomain !== tokenSubdomain) {
      throw new ForbiddenException('Tenant header does not match token');
    }

    req.tenant = {
      id: tenantId,
      subdomain: tokenSubdomain,
    };

    return true;
  }
}