import { ROLE, type LotDetailsRow, type PublicUser } from '@app/contracts';
import { LotsController } from './lots.controller';
import type { LotsService } from './lots.service';

const LOT_ID = '6f1c2f5e-8f43-4f0e-9a43-0c5b8f0f0a11';
const moderator = {
  id: '9c5b94b1-35ad-49bb-b118-8e8fc24abf80',
  role: ROLE.MODERATOR,
} as PublicUser;

const ACTIONS = ['approveLot', 'rejectLot', 'blockLot', 'unblockLot'] as const;

describe('LotsController moderation actions', () => {
  it.each(ACTIONS)(
    '%s passes the acting moderator to the service',
    async (action) => {
      const call = jest.fn(() =>
        Promise.resolve({ id: LOT_ID } as LotDetailsRow),
      );
      const service = { [action]: call } as unknown as LotsService;
      const controller = new LotsController(service);

      await controller[action]({ id: LOT_ID }, moderator);

      expect(call).toHaveBeenCalledWith(LOT_ID, moderator);
    },
  );
});
