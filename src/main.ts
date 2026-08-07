import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import {DocumentBuilder, SwaggerModule} from "@nestjs/swagger";
import {ValidationPipe} from "@nestjs/common";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors();
  app.useGlobalPipes(
      new ValidationPipe({
          whitelist: true,
          forbidNonWhitelisted: true,
          transform: true, // querylarni avtomatik stringga aylantiradi
          transformOptions: {
              enableImplicitConversion: true,
          },
      })
  )
  if (process.env.NODE_ENV === 'development') {
    const config = new DocumentBuilder()
        .setTitle('Configuration')
        .setDescription('The Configuration API description')
        .setVersion('1.0.0')
        .addBearerAuth()
        .build();
    const documentFactory = () => SwaggerModule.createDocument(app, config);

    SwaggerModule.setup('api/swagger', app, documentFactory);
  }
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
