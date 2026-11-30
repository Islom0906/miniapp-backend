"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantScopeGuard = void 0;
const common_1 = require("@nestjs/common");
let TenantScopeGuard = class TenantScopeGuard {
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user) {
            throw new common_1.ForbiddenException('User session not found');
        }
        if (user.role === 'SUPER_ADMIN') {
            return true;
        }
        if (user.role === 'TENANT_ADMIN' || user.role === 'CASHIER') {
            if (!user.tenantId) {
                throw new common_1.ForbiddenException('Tenant ID is missing in user profile');
            }
            const tenantIdStr = user.tenantId.toString();
            if (request.query) {
                request.query.tenantId = tenantIdStr;
            }
            if (request.method === 'POST' && request.body) {
                request.body.tenantId = tenantIdStr;
            }
            return true;
        }
        throw new common_1.ForbiddenException('Unknown role, access denied');
    }
};
exports.TenantScopeGuard = TenantScopeGuard;
exports.TenantScopeGuard = TenantScopeGuard = __decorate([
    (0, common_1.Injectable)()
], TenantScopeGuard);
//# sourceMappingURL=tenant-scope.guard.js.map