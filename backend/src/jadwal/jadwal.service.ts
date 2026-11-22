import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateJadwalDto } from './dto/create-jadwal.dto';
import { UpdateJadwalDto } from './dto/update-jadwal.dto';
import { Jadwal } from './entities/jadwal.entity';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JadwalService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateJadwalDto): Promise<Jadwal> {
    await this.tolakDuplikat(dto);

    const jadwal = await this.prisma.jadwal.create({
      data: {
        nama: dto.nama.trim(),
        tanggal: this.keTanggalDatabase(dto.tanggal),
        jam: dto.jam,
        kategori: dto.kategori.trim(),
        catatan: dto.catatan?.trim() || null,
      },
    });

    return this.keEntity(jadwal);
  }

  async findAll(): Promise<Jadwal[]> {
    const jadwal = await this.prisma.jadwal.findMany({
      orderBy: [{ tanggal: 'asc' }, { jam: 'asc' }],
    });

    return jadwal.map((item) => this.keEntity(item));
  }

  async findOne(id: number): Promise<Jadwal> {
    const jadwal = await this.prisma.jadwal.findUnique({ where: { id } });

    if (!jadwal) {
      throw new NotFoundException(`Jadwal dengan id ${id} tidak ditemukan.`);
    }

    return this.keEntity(jadwal);
  }

  async update(id: number, dto: UpdateJadwalDto): Promise<Jadwal> {
    const jadwalSaatIni = await this.prisma.jadwal.findUnique({
      where: { id },
    });

    if (!jadwalSaatIni) {
      throw new NotFoundException(`Jadwal dengan id ${id} tidak ditemukan.`);
    }

    const dataBaru = {
      nama: dto.nama?.trim() ?? jadwalSaatIni.nama,
      tanggal: dto.tanggal ?? this.keTanggalString(jadwalSaatIni.tanggal),
      jam: dto.jam ?? jadwalSaatIni.jam,
    };

    await this.tolakDuplikat(dataBaru, id);

    const jadwal = await this.prisma.jadwal.update({
      where: { id },
      data: {
        ...(dto.nama !== undefined ? { nama: dto.nama.trim() } : {}),
        ...(dto.tanggal !== undefined
          ? { tanggal: this.keTanggalDatabase(dto.tanggal) }
          : {}),
        ...(dto.jam !== undefined ? { jam: dto.jam } : {}),
        ...(dto.kategori !== undefined ? { kategori: dto.kategori.trim() } : {}),
        ...(dto.catatan !== undefined
          ? { catatan: dto.catatan.trim() || null }
          : {}),
      },
    });

    return this.keEntity(jadwal);
  }

  async remove(id: number): Promise<Jadwal> {
    const jadwal = await this.prisma.jadwal.findUnique({ where: { id } });

    if (!jadwal) {
      throw new NotFoundException(`Jadwal dengan id ${id} tidak ditemukan.`);
    }

    const jadwalDihapus = await this.prisma.jadwal.delete({ where: { id } });
    return this.keEntity(jadwalDihapus);
  }

  private async tolakDuplikat(
    data: Pick<Jadwal, 'nama' | 'tanggal' | 'jam'>,
    kecualiId?: number,
  ): Promise<void> {
    const duplikat = await this.prisma.jadwal.findFirst({
      where: {
        nama: { equals: data.nama.trim(), mode: 'insensitive' },
        tanggal: this.keTanggalDatabase(data.tanggal),
        jam: data.jam,
        ...(kecualiId !== undefined ? { id: { not: kecualiId } } : {}),
      },
    });

    if (duplikat) {
      throw new ConflictException(
        'Jadwal dengan nama, tanggal, dan jam tersebut sudah tercatat.',
      );
    }
  }

  private keTanggalDatabase(tanggal: string): Date {
    return new Date(`${tanggal.slice(0, 10)}T00:00:00.000Z`);
  }

  private keTanggalString(tanggal: Date): string {
    return tanggal.toISOString().slice(0, 10);
  }

  private keEntity(jadwal: {
    id: number;
    nama: string;
    tanggal: Date;
    jam: string;
    kategori: string;
    catatan: string | null;
  }): Jadwal {
    return {
      id: jadwal.id,
      nama: jadwal.nama,
      tanggal: this.keTanggalString(jadwal.tanggal),
      jam: jadwal.jam,
      kategori: jadwal.kategori,
      catatan: jadwal.catatan ?? '',
    };
  }
}
