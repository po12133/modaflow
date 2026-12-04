import { applyDecorators, type CanActivate, type ExecutionContext, HttpStatus, Injectable, UseGuards } from '@nestjs/common';
import { ApiForbiddenResponse } from '@nestjs/swagger';
import { AppError } from '../common/app-error.js';
import type { AppRequest } from '../common/request-context.js';
import { DEMO_RESTRICTED_MESSAGE, isRestricted } from './demo-rules.js';
import { DemoService } from './demo.service.js';

@Injectable()
export class DemoRestrictionGuard implements CanActivate {
  constructor(private readonly demo: DemoService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AppRequest>();
    if (!req.auth) return true;
    if (isRestricted(await this.demo.modeForUser(req.auth.userId))) {
      throw new AppError(HttpStatus.FORBIDDEN, 'DEMO_RESTRICTED', DEMO_RESTRICTED_MESSAGE);
    }
    return true;
  }
}

/** Refuses the route for the shared demo account (password, purchases, plan changes). */
export const BlockedInDemo = () =>
  applyDecorators(UseGuards(DemoRestrictionGuard), ApiForbiddenResponse({ description: 'DEMO_RESTRICTED en la cuenta de demostración' }));
