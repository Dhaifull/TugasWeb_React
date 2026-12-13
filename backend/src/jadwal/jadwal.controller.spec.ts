import { Test, TestingModule } from '@nestjs/testing';
import { JadwalController } from './jadwal.controller';
import { JadwalService } from './jadwal.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

describe('JadwalController', () => {
  let controller: JadwalController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [JadwalController],
      providers: [JadwalService, { provide: PrismaService, useValue: {} }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<JadwalController>(JadwalController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
