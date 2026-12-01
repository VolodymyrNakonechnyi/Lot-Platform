import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'node:crypto';
import {
  LOT_IMAGE_TYPES,
  type LotImageUploadDto,
  type LotImageUploadResponse,
} from '@app/contracts';
import type { AppConfig, StorageConfig } from '../config/types';

export const S3_CLIENT = Symbol('S3_CLIENT');
export const UPLOAD_URL_TTL_SECONDS = 5 * 60;

export function createS3Client(storage: StorageConfig): S3Client {
  return new S3Client({
    endpoint: storage.endpoint,
    region: storage.region,
    forcePathStyle: true,
    credentials: {
      accessKeyId: storage.accessKeyId,
      secretAccessKey: storage.secretAccessKey,
    },
  });
}

@Injectable()
export class StorageService {
  private readonly storage: StorageConfig;

  constructor(
    @Inject(S3_CLIENT) private readonly s3: S3Client,
    config: ConfigService<AppConfig, true>,
  ) {
    this.storage = config.get('storage', { infer: true });
  }

  lotImageKey(userId: string, contentType: LotImageUploadDto['contentType']) {
    return `lots/uploads/${userId}/${randomUUID()}.${LOT_IMAGE_TYPES[contentType]}`;
  }

  publicUrl(key: string): string {
    return `${this.storage.cdnBaseUrl}/${key}`;
  }

  async presignLotImage(
    userId: string,
    { contentType, size }: LotImageUploadDto,
    now = new Date(),
  ): Promise<LotImageUploadResponse> {
    const key = this.lotImageKey(userId, contentType);
    const uploadUrl = await getSignedUrl(
      this.s3,
      new PutObjectCommand({
        Bucket: this.storage.bucket,
        Key: key,
        ContentType: contentType,
        ContentLength: size,
      }),
      {
        expiresIn: UPLOAD_URL_TTL_SECONDS,
        signableHeaders: new Set(['content-type', 'content-length']),
      },
    );

    return {
      key,
      uploadUrl,
      publicUrl: this.publicUrl(key),
      method: 'PUT',
      headers: { 'Content-Type': contentType },
      expiresAt: new Date(
        now.getTime() + UPLOAD_URL_TTL_SECONDS * 1000,
      ).toISOString(),
    };
  }
}
