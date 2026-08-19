import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { TenantService } from '../../modules/tenant/tenant.service';
export declare class ProductPricingInterceptor implements NestInterceptor {
    private readonly tenantService;
    constructor(tenantService: TenantService);
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
    private stripCostPrice;
    private extractTenantId;
    private convertPrices;
}
