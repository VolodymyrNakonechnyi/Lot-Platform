import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  lotImageUploadSchema,
  type LotImageUploadDto,
  type LotImageUploadResponse,
} from '@app/contracts';
import { Authenticate, CurrentUser } from '@nestjs/authentication';
import { ZodSerializerDto } from 'nestjs-zod';
import { LotImageUploadResponseDto } from './storage.dto';
import { StorageService } from './storage.service';

@Controller('uploads')
export class StorageController {
  constructor(private readonly storage: StorageService) {}

  @Post('lot-images')
  @Authenticate()
  @HttpCode(HttpStatus.CREATED)
  @ZodSerializerDto(LotImageUploadResponseDto)
  async createLotImageUpload(
    @CurrentUser('id') userId: string,
    @Body({ schema: lotImageUploadSchema }) body: LotImageUploadDto,
  ): Promise<LotImageUploadResponse> {
    return await this.storage.presignLotImage(userId, body);
  }
}
