import { HttpStatus, Injectable } from '@nestjs/common';
import type { UserDto } from '../auth/dto.js';
import { PasswordService } from '../auth/password.service.js';
import { SessionService } from '../auth/session.service.js';
import { USER_SELECT, userView } from '../auth/user-view.js';
import { AppError } from '../common/app-error.js';
import type { AuthContext } from '../common/request-context.js';
import { ConfigService } from '@nestjs/config';
import { EnvironmentVariables } from '../config/env.validation.js';
import { passwordChangedEmail } from '../mail/account-emails.js';
import { MailService } from '../mail/mail.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordService,
    private readonly sessions: SessionService,
    private readonly mail: MailService,
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  async updateProfile(userId: string, name: string): Promise<UserDto> {
    return userView(await this.prisma.user.update({ where: { id: userId }, data: { name }, select: USER_SELECT }));
  }

  async changePassword(auth: AuthContext, currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: auth.userId },
      select: { id: true, email: true, name: true, passwordHash: true },
    });
    if (!user.passwordHash) {
      throw new AppError(
        HttpStatus.BAD_REQUEST,
        'INVALID_CURRENT_PASSWORD',
        'Tu cuenta entra con Google y aún no tiene contraseña. Puedes crear una con "¿Olvidaste tu contraseña?".',
      );
    }
    if (!(await this.passwords.verify(user.passwordHash, currentPassword))) {
      throw new AppError(HttpStatus.BAD_REQUEST, 'INVALID_CURRENT_PASSWORD', 'La contraseña actual no es correcta.');
    }
    await this.prisma.user.update({
      where: { id: auth.userId },
      data: { passwordHash: await this.passwords.hash(newPassword) },
    });
    await this.sessions.revokeAllForUser(auth.userId, auth.sessionId);
    await this.mail.deliver(
      passwordChangedEmail({ userId: user.id, email: user.email, name: user.name }, this.config.get('WEB_APP_URL', { infer: true }), new Date()),
    );
  }
}
