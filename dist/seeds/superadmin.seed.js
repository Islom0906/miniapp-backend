"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("../app.module");
const mongoose_1 = require("@nestjs/mongoose");
const user_model_1 = require("../user/user.model");
const bcryptjs_1 = require("bcryptjs");
const config_1 = require("@nestjs/config");
async function seed() {
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const configService = app.get(config_1.ConfigService);
    const userModel = app.get((0, mongoose_1.getModelToken)(user_model_1.User.name));
    const email = configService.get('SUPERADMIN_EMAIL');
    const password = configService.get('SUPERADMIN_PASSWORD');
    if (!email || !password) {
        await app.close();
        return;
    }
    const exists = await userModel.findOne({ email });
    if (exists) {
        await app.close();
        return;
    }
    const salt = await (0, bcryptjs_1.genSalt)(10);
    const passwordHash = await (0, bcryptjs_1.hash)(password, salt);
    await userModel.create({
        fullName: 'Super Admin',
        email,
        password: passwordHash,
        role: 'SUPER_ADMIN',
    });
    console.log('SuperAdmin muvaffaqiyatli yaratildi!');
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    await app.close();
}
seed();
//# sourceMappingURL=superadmin.seed.js.map