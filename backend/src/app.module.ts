import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { JadwalModule } from './jadwal/jadwal.module';
import { AuthModule } from './auth/auth.module';
import { AiModule } from './ai/ai.module';

@Module({
  imports: [AuthModule, JadwalModule, AiModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
