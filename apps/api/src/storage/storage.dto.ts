import { createZodDto } from 'nestjs-zod';
import { lotImageUploadResponseSchema } from '@app/contracts';

export class LotImageUploadResponseDto extends createZodDto(
  lotImageUploadResponseSchema,
) {}
