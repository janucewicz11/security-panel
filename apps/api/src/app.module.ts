import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { TargetsModule } from './targets/targets.module';

@Module({
  imports: [PrismaModule, TargetsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
