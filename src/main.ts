import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService<{ PORT: number; HOST: string }>);
  const logger = new Logger(AppModule.name);

  const port = config.getOrThrow<number>('PORT');
  const host = config.getOrThrow<string>('HOST');

  try {
    await app.listen(port, host);

    logger.log(`🚀 Server is running at: ${host}`);
    logger.log(`📄 Documentation is available at: ${host}/docs`);
  } catch (error) {
    if (error instanceof Error) {
      logger.error(`❌ Failed to start server: ${error.message}`, error);
    }

    process.exit(1);
  }
}

void bootstrap();
