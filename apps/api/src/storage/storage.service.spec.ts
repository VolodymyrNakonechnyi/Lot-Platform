import { S3Client } from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';
import { lotImageUploadSchema } from '@app/contracts';
import { StorageService, UPLOAD_URL_TTL_SECONDS } from './storage.service';

const storage = {
  endpoint: 'https://localhost:9000',
  region: 'us-east-1',
  accessKeyId: 'test-key',
  secretAccessKey: 'test-secret',
  bucket: 'lot-images',
  cdnBaseUrl: 'https://cdn.example.test/lot-images',
};

function service() {
  const s3 = new S3Client({
    endpoint: storage.endpoint,
    region: storage.region,
    forcePathStyle: true,
    credentials: {
      accessKeyId: storage.accessKeyId,
      secretAccessKey: storage.secretAccessKey,
    },
  });
  const config = { get: () => storage } as unknown as ConfigService;
  return new StorageService(s3, config as never);
}

describe('StorageService.presignLotImage', () => {
  it('signs a PUT for the user prefix with content type and length', async () => {
    const now = new Date('2026-12-01T10:00:00Z');
    const result = await service().presignLotImage(
      'user-1',
      { contentType: 'image/png', size: 1234 },
      now,
    );
    const url = new URL(result.uploadUrl);

    expect(result.key).toMatch(/^lots\/uploads\/user-1\/[0-9a-f-]{36}\.png$/);
    expect(url.origin + url.pathname).toBe(
      `${storage.endpoint}/${storage.bucket}/${result.key}`,
    );
    expect(url.searchParams.get('X-Amz-Expires')).toBe(
      String(UPLOAD_URL_TTL_SECONDS),
    );
    expect(url.searchParams.get('X-Amz-SignedHeaders')).toContain(
      'content-length',
    );
    expect(url.searchParams.get('X-Amz-SignedHeaders')).toContain(
      'content-type',
    );
    expect(result.publicUrl).toBe(`${storage.cdnBaseUrl}/${result.key}`);
    expect(result.headers).toEqual({ 'Content-Type': 'image/png' });
    expect(result.expiresAt).toBe('2026-12-01T10:05:00.000Z');
  });

  it('gives every upload its own key', async () => {
    const svc = service();
    const a = await svc.presignLotImage('u', {
      contentType: 'image/jpeg',
      size: 1,
    });
    const b = await svc.presignLotImage('u', {
      contentType: 'image/jpeg',
      size: 1,
    });
    expect(a.key).not.toBe(b.key);
    expect(a.key.endsWith('.jpg')).toBe(true);
  });
});

describe('lotImageUploadSchema', () => {
  it.each([
    [{ contentType: 'image/gif', size: 10 }, 'unsupported_image_type'],
    [{ contentType: 'image/png', size: 0 }, 'empty_file'],
    [
      { contentType: 'image/png', size: 10 * 1024 * 1024 + 1 },
      'image_too_large',
    ],
  ])('rejects %j', (input, message) => {
    const parsed = lotImageUploadSchema.safeParse(input);
    expect(parsed.success).toBe(false);
    expect(parsed.error?.issues[0].message).toBe(message);
  });
});
