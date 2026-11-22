import { ApiProperty } from '@nestjs/swagger';
import { Equals, IsString, MaxLength, MinLength } from 'class-validator';

export class RestoreBackupDto {
  @ApiProperty({ example: 'RESTAURAR' }) @Equals('RESTAURAR', { message: 'Escribe RESTAURAR para confirmar.' }) confirm!: string;
  @ApiProperty() @IsString() @MinLength(1, { message: 'Escribe tu contraseña.' }) @MaxLength(200) password!: string;
}
