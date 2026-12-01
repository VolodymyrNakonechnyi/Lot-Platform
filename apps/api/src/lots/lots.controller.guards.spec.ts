import { GUARDS_METADATA } from '@nestjs/common/constants';
import { ModeratorGuard } from '../common/guards/moderator.guard';
import { LotsController } from './lots.controller';

const MODERATION_ROUTES = [
  'listLots',
  'approveLot',
  'rejectLot',
  'blockLot',
  'unblockLot',
] as const;

describe('LotsController moderation routes', () => {
  it.each(MODERATION_ROUTES)('%s is guarded by ModeratorGuard', (route) => {
    const handler = Object.getOwnPropertyDescriptor(
      LotsController.prototype,
      route,
    )?.value as object;
    const guards = (Reflect.getMetadata(GUARDS_METADATA, handler) ??
      []) as unknown[];
    expect(guards).toContain(ModeratorGuard);
  });
});
