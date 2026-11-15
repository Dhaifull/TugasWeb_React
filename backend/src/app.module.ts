import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { JadwalModule } from './jadwal/jadwal.module';

@Module({
  imports: [JadwalModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
