import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';
import { BuatDraftDto } from './dto/buat-draft.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('jadwal')
  buatDraft(@Body() dto: BuatDraftDto) {
    return this.aiService.buatDraft(dto.teks);
  }
}
