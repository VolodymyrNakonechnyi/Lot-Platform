import { ForbiddenException } from '@nestjs/common';
import type { Cache } from '@nestjs/cache-manager';
import type { EventEmitter2 } from '@nestjs/event-emitter';
import {
  LOT_STATUS,
  ROLE,
  type LotDetailsRow,
  type LotStatus,
  type PublicUser,
  type Role,
} from '@app/contracts';
import type { Database } from 'src/db/types';
import { LotsService } from './lots.service';

const LOT_ID = '6f1c2f5e-8f43-4f0e-9a43-0c5b8f0f0a11';
const SELLER_ID = '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed';

const user = (id: string, role: Role): PublicUser => ({
  id,
  role,
  username: null,
  avatarUrl: null,
  email: `${role}@example.com`,
  confirmedEmail: true,
  name: null,
  phoneNumber: null,
  confirmedPhoneNumber: false,
  updatedAt: new Date(0),
  createdAt: new Date(0),
  lastLogin: null,
});

const admin = user('a6d0f2a4-4a8d-4f8a-9c3e-1f2b3c4d5e6f', ROLE.ADMIN);
const moderator = user('9c5b94b1-35ad-49bb-b118-8e8fc24abf80', ROLE.MODERATOR);
const sellingModerator = user(SELLER_ID, ROLE.MODERATOR);

const fakeDb = {
  query: {
    lots: { findFirst: () => ({ prepare: () => ({ execute: jest.fn() }) }) },
  },
} as unknown as Database;

function serviceWithPendingLot() {
  const service = new LotsService(
    fakeDb,
    {} as Cache,
    {} as unknown as EventEmitter2,
  );
  let status: LotStatus = LOT_STATUS.PENDING;
  jest.spyOn(service, 'sellerOf').mockResolvedValue(SELLER_ID);
  jest
    .spyOn(service, 'currentStatus')
    .mockImplementation(() => Promise.resolve(status));
  const changeStatus = jest
    .spyOn(service, 'changeStatus')
    .mockImplementation((_id, _from, to) => {
      status = to;
      return Promise.resolve();
    });
  jest
    .spyOn(service, 'getLotById')
    .mockImplementation((id) =>
      Promise.resolve({ id, status } as LotDetailsRow),
    );
  return { service, changeStatus, status: () => status };
}

describe('LotsService moderation actions', () => {
  it('Approve a pending lot: an administrator publishes it', async () => {
    const { service, changeStatus } = serviceWithPendingLot();

    const lot = await service.approveLot(LOT_ID, admin);

    expect(changeStatus).toHaveBeenCalledWith(
      LOT_ID,
      LOT_STATUS.PENDING,
      LOT_STATUS.PUBLISHED,
    );
    expect(lot.status).toBe(LOT_STATUS.PUBLISHED);
  });

  it('Moderator approves a pending lot: the lot becomes published', async () => {
    const { service } = serviceWithPendingLot();

    const lot = await service.approveLot(LOT_ID, moderator);

    expect(lot.status).toBe(LOT_STATUS.PUBLISHED);
  });

  it('Moderator cannot moderate own lot: 403 and the status is unchanged', async () => {
    const { service, changeStatus, status } = serviceWithPendingLot();

    for (const action of ['approveLot', 'rejectLot'] as const) {
      await expect(service[action](LOT_ID, sellingModerator)).rejects.toThrow(
        ForbiddenException,
      );
    }

    expect(changeStatus).not.toHaveBeenCalled();
    expect(status()).toBe(LOT_STATUS.PENDING);
  });
});
