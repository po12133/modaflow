import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Length, Matches, MaxLength } from 'class-validator';
import { IsStrongPassword, NormalizeEmail, Trim } from '../common/validation.js';
import type { DemoMode, MembershipRole } from '../generated/prisma/enums.js';

export class RegisterDto {
  @ApiProperty({ example: 'Carla Méndez' })
  @Trim()
  @IsString()
  @Length(2, 120, { message: 'El nombre debe tener entre 2 y 120 caracteres.' })
  name!: string;

  @ApiProperty({ example: 'carla@mitienda.bo' })
  @NormalizeEmail()
  @IsEmail({}, { message: 'Ingresa un correo válido.' })
  @MaxLength(254)
  email!: string;

  @ApiProperty({ example: 'Moda2026segura', minLength: 8 })
  @IsStrongPassword()
  password!: string;
}

export class LoginDto {
  @ApiProperty({ example: 'carla@mitienda.bo' })
  @NormalizeEmail()
  @IsEmail({}, { message: 'Ingresa un correo válido.' })
  @MaxLength(254)
  email!: string;

  @ApiProperty({ example: 'Moda2026segura' })
  @IsString()
  @Length(1, 128)
  password!: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: 'carla@mitienda.bo' })
  @NormalizeEmail()
  @IsEmail({}, { message: 'Ingresa un correo válido.' })
  @MaxLength(254)
  email!: string;
}

export class ResetPasswordDto {
  @ApiProperty({ description: 'Token recibido en el enlace de recuperación' })
  @IsString()
  @Length(20, 200)
  token!: string;

  @ApiProperty({ example: 'NuevaClave2026' })
  @IsStrongPassword()
  password!: string;
}

export class UserDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() email!: string;
  @ApiProperty() createdAt!: Date;
  @ApiProperty({ description: 'false hasta que confirme el código enviado a su correo' }) emailVerified!: boolean;
}

export class MembershipDto {
  @ApiProperty() tenantId!: string;
  @ApiProperty() tenantName!: string;
  @ApiProperty({ enum: ['OWNER', 'ADMIN', 'SELLER'] }) role!: MembershipRole;
  @ApiProperty({ description: 'false en una compra directa hasta que configura su tienda tras pagar' }) hasStore!: boolean;
  @ApiProperty({ enum: ['PREPARING', 'LIVE'], nullable: true, description: 'Tienda demo compartida; null en las tiendas reales' })
  demoMode!: DemoMode | null;
}

export class MeDto {
  @ApiProperty({ type: UserDto }) user!: UserDto;
  @ApiProperty({ type: MembershipDto, nullable: true, description: 'Tenant activo; null si aún no creó su tienda' })
  membership!: MembershipDto | null;
  @ApiProperty({ description: 'true cuando el usuario debe completar la configuración inicial de su tienda' })
  needsOnboarding!: boolean;
  @ApiProperty({ description: 'true si el usuario todavía no usó su prueba gratuita' }) trialAvailable!: boolean;
}

export class VerifyEmailDto {
  @ApiProperty({ example: '482913' })
  @Trim()
  @Matches(/^\d{6}$/, { message: 'El código tiene 6 dígitos.' })
  code!: string;
}

export class VerificationStatusDto {
  @ApiProperty() email!: string;
  @ApiProperty() verified!: boolean;
  @ApiProperty({ description: 'Segundos que faltan para poder pedir otro código' }) resendInSeconds!: number;
}

export class GoogleStatusDto {
  @ApiProperty() enabled!: boolean;
}

export class GoogleStartDto {
  @ApiProperty() @IsString() @Length(16, 200) state!: string;
  @ApiProperty() @IsString() @Length(16, 200) nonce!: string;
  @ApiProperty() @IsString() @Matches(/^[A-Za-z0-9_-]{43}$/) codeChallenge!: string;
}

export class GoogleUrlDto {
  @ApiProperty() url!: string;
}

export class GoogleCallbackDto {
  @ApiProperty() @IsString() @Length(10, 2048) code!: string;
  @ApiProperty() @IsString() @Matches(/^[A-Za-z0-9._~-]{43,128}$/) codeVerifier!: string;
  @ApiProperty() @IsString() @Length(16, 200) nonce!: string;
}

export class GoogleSignInDto extends UserDto {
  @ApiProperty({ description: 'true cuando la cuenta se creó en este ingreso' }) created!: boolean;
}

export class MessageDto {
  @ApiProperty() message!: string;
}
