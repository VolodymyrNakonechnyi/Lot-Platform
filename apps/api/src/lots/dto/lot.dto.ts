import { createZodDto } from 'nestjs-zod';
import { lotDetailsSchema, lotSummariesSchema } from '@app/contracts';

export class LotDetailsDto extends createZodDto(lotDetailsSchema) {}

export class LotSummariesDto extends createZodDto(lotSummariesSchema) {}
