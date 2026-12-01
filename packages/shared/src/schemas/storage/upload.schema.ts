import { z } from 'zod';

export const LOT_IMAGE_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
} as const;

export type LotImageType = keyof typeof LOT_IMAGE_TYPES;

export const MAX_LOT_IMAGE_BYTES = 10 * 1024 * 1024;

export const lotImageUploadSchema = z.strictObject({
  contentType: z.enum(
    Object.keys(LOT_IMAGE_TYPES) as [LotImageType, ...LotImageType[]],
    'unsupported_image_type',
  ),
  size: z
    .number()
    .int()
    .positive('empty_file')
    .max(MAX_LOT_IMAGE_BYTES, 'image_too_large'),
});

export type LotImageUploadDto = z.infer<typeof lotImageUploadSchema>;

export const lotImageUploadResponseSchema = z.object({
  key: z.string(),
  uploadUrl: z.url(),
  publicUrl: z.url(),
  method: z.literal('PUT'),
  headers: z.record(z.string(), z.string()),
  expiresAt: z.iso.datetime(),
});

export type LotImageUploadResponse = z.infer<
  typeof lotImageUploadResponseSchema
>;
