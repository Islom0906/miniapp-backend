"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const swagger_1 = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const mongoose_cast_error_filter_1 = require("./common/filters/mongoose-cast-error.filter");
const dns = require("dns");
dns.setDefaultResultOrder('ipv4first');
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.setGlobalPrefix('api');
    app.enableCors();
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));
    app.useGlobalFilters(new mongoose_cast_error_filter_1.MongooseCastErrorFilter());
    if (process.env.NODE_ENV === 'development') {
        const config = new swagger_1.DocumentBuilder()
            .setTitle('API Base')
            .setDescription('Root API configuration')
            .setVersion('1.0.0')
            .addBearerAuth()
            .build();
        const baseDocument = swagger_1.SwaggerModule.createDocument(app, config);
        const filterPaths = (doc, title, description, predicate) => {
            const cloned = JSON.parse(JSON.stringify(doc));
            cloned.info = {
                title,
                description,
                version: doc.info.version || '1.0.0',
            };
            cloned.paths = {};
            const usedTags = new Set();
            for (const [path, value] of Object.entries(doc.paths)) {
                if (predicate(path)) {
                    cloned.paths[path] = value;
                    const operations = value;
                    for (const method of Object.keys(operations)) {
                        const op = operations[method];
                        if (op && Array.isArray(op.tags)) {
                            op.tags.forEach((tag) => usedTags.add(tag));
                        }
                    }
                }
            }
            if (Array.isArray(cloned.tags)) {
                cloned.tags = cloned.tags.filter((t) => usedTags.has(t.name));
            }
            return cloned;
        };
        const superAdminDocument = filterPaths(baseDocument, 'Super Admin API', 'API documentation for Super Admin operations', (path) => path.includes('/super-admin'));
        swagger_1.SwaggerModule.setup('api/swagger/super-admin', app, superAdminDocument);
        const tenantAdminDocument = filterPaths(baseDocument, 'Tenant Admin API', 'API documentation for Tenant/Store administration operations', (path) => !path.includes('/super-admin') && !path.includes('/v1/store'));
        swagger_1.SwaggerModule.setup('api/swagger/tenant-admin', app, tenantAdminDocument);
        const storeDocument = filterPaths(baseDocument, 'Storefront API', 'API documentation for Telegram Mini App storefront operations', (path) => path.includes('/v1/store'));
        swagger_1.SwaggerModule.setup('api/swagger/store', app, storeDocument);
    }
    await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
//# sourceMappingURL=main.js.map