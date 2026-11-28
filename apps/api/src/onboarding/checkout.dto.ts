import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches } from 'class-validator';

export class CheckoutDto {
  @ApiProperty({ example: 'pro' }) @IsString() @Matches(/^[a-z0-9_-]{2,32}$/) planCode!: string;
}
