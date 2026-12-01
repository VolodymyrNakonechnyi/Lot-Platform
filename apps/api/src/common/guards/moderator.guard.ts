import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { canModerate, type PublicUser } from '@app/contracts';

@Injectable()
export class ModeratorGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user } = context
      .switchToHttp()
      .getRequest<{ user?: PublicUser | null }>();

    if (!user) {
      throw new UnauthorizedException();
    }
    if (!canModerate(user.role)) {
      throw new ForbiddenException('Moderator only allowed');
    }

    return true;
  }
}
