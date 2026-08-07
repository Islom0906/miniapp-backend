import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../user/user.model';
import { genSalt, hash } from 'bcryptjs';
import { ConfigService } from '@nestjs/config';

async function seed() {
    const app = await NestFactory.createApplicationContext(AppModule);

    const configService = app.get(ConfigService);
    const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));

    const email = configService.get<string>('SUPERADMIN_EMAIL');
    const password = configService.get<string>('SUPERADMIN_PASSWORD');

    if (!email || !password) {
        await app.close();
        return;
    }

    const exists = await userModel.findOne({ email });
    if (exists) {
        await app.close();
        return;
    }

    const salt = await genSalt(10);
    const passwordHash = await hash(password, salt);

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