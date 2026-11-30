import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';

@Injectable()
export class TenantScopeGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User session not found');
    }

    // SUPER_ADMIN has global access, no restriction
    if (user.role === 'SUPER_ADMIN') {
      return true;
    }

    if (user.role === 'TENANT_ADMIN' || user.role === 'CASHIER') {
      if (!user.tenantId) {
        throw new ForbiddenException('Tenant ID is missing in user profile');
      }

      const tenantIdStr = user.tenantId.toString();

      // Automatically scope query parameters
      if (request.query) {
        request.query.tenantId = tenantIdStr;
      }

      // Automatically scope body parameters for creation (POST) requests
      if (request.method === 'POST' && request.body) {
        request.body.tenantId = tenantIdStr;
      }

      return true;
    }

    throw new ForbiddenException('Unknown role, access denied');
  }
}
