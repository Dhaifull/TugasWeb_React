import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateJadwalDto } from './dto/create-jadwal.dto';
import { UpdateJadwalDto } from './dto/update-jadwal.dto';
import { Jadwal } from './entities/jadwal.entity';

@Injectable()
export class JadwalService {
  private readonly daftarJadwal: Jadwal[] = [];
  private idBerikutnya = 1;

  create(dto: CreateJadwalDto): Jadwal {
    this.tolakDuplikat(dto);

    const jadwal: Jadwal = {
      id: this.idBerikutnya++,
      nama: dto.nama.trim(),
      tanggal: dto.tanggal,
      jam: dto.jam,
      kategori: dto.kategori.trim(),
      catatan: dto.catatan?.trim() ?? '',
    };

    this.daftarJadwal.push(jadwal);
    return jadwal;
  }

  findAll(): Jadwal[] {
    return this.daftarJadwal;
  }

  findOne(id: number): Jadwal {
    const jadwal = this.daftarJadwal.find((item) => item.id === id);

    if (!jadwal) {
      throw new NotFoundException(`Jadwal dengan id ${id} tidak ditemukan.`);
    }

    return jadwal;
  }

  update(id: number, dto: UpdateJadwalDto): Jadwal {
    const jadwal = this.findOne(id);
    const dataBaru = {
      nama: dto.nama?.trim() ?? jadwal.nama,
      tanggal: dto.tanggal ?? jadwal.tanggal,
      jam: dto.jam ?? jadwal.jam,
      kategori: dto.kategori?.trim() ?? jadwal.kategori,
      catatan: dto.catatan?.trim() ?? jadwal.catatan,
    };

    this.tolakDuplikat(dataBaru, id);
    Object.assign(jadwal, dataBaru);
    return jadwal;
  }

  remove(id: number): Jadwal {
    const jadwal = this.findOne(id);
    const index = this.daftarJadwal.findIndex((item) => item.id === id);
    this.daftarJadwal.splice(index, 1);
    return jadwal;
  }

  private tolakDuplikat(
    data: Pick<Jadwal, 'nama' | 'tanggal' | 'jam'>,
    kecualiId?: number,
  ): void {
    const duplikat = this.daftarJadwal.some(
      (jadwal) =>
        jadwal.id !== kecualiId &&
        jadwal.nama.toLocaleLowerCase('id-ID') ===
          data.nama.trim().toLocaleLowerCase('id-ID') &&
        jadwal.tanggal === data.tanggal &&
        jadwal.jam === data.jam,
    );

    if (duplikat) {
      throw new ConflictException(
        'Jadwal dengan nama, tanggal, dan jam tersebut sudah ada.',
      );
    }
  }
}
