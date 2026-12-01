import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { ROLE, type Role } from '@app/contracts';
import { ModeratorGuard } from './moderator.guard';

function contextFor(role?: Role): ExecutionContext {
  const user = role ? { id: 'u1', role } : null;
  return {
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}

describe('ModeratorGuard', () => {
  const guard = new ModeratorGuard();

  it('Moderator requests the queue: a moderator passes', () => {
    expect(guard.canActivate(contextFor(ROLE.MODERATOR))).toBe(true);
  });

  it('an administrator passes', () => {
    expect(guard.canActivate(contextFor(ROLE.ADMIN))).toBe(true);
  });

  it('Non-admin requests the queue: a regular user gets 403', () => {
    expect(() => guard.canActivate(contextFor(ROLE.USER))).toThrow(
      ForbiddenException,
    );
  });

  it('Anonymous request: no session gets 401', () => {
    expect(() => guard.canActivate(contextFor())).toThrow(
      UnauthorizedException,
    );
  });
});
