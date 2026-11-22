import { Test, TestingModule } from '@nestjs/testing';
import { JadwalController } from './jadwal.controller';
import { JadwalService } from './jadwal.service';
import { PrismaService } from '../prisma/prisma.service';

describe('JadwalController', () => {
  let controller: JadwalController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [JadwalController],
      providers: [JadwalService, { provide: PrismaService, useValue: {} }],
    }).compile();

    controller = module.get<JadwalController>(JadwalController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
