import {
  IsDateString,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateJadwalDto {
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  nama!: string;

  @IsDateString()
  tanggal!: string;

  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'jam harus menggunakan format HH:mm.',
  })
  jam!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(40)
  kategori!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  catatan?: string;
}
