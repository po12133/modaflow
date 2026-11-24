import { Global, Module } from '@nestjs/common';
import { MailModule } from '../mail/mail.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { EmailVerificationController } from './email-verification.controller.js';
import { EmailVerificationService } from './email-verification.service.js';
import { GoogleAuthController } from './google-auth.controller.js';
import { GoogleAuthService } from './google-auth.service.js';
import { PasswordService } from './password.service.js';
import { SessionService } from './session.service.js';

@Global()
@Module({
  imports: [MailModule],
  controllers: [AuthController, EmailVerificationController, GoogleAuthController],
  providers: [AuthService, EmailVerificationService, GoogleAuthService, PasswordService, SessionService],
  exports: [PasswordService, SessionService],
})
export class AuthModule {}
