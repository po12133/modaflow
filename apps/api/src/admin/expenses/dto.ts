import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, IsUUID, Length, Matches, MaxLength } from 'class-validator';
import { Trim, TrimToNull } from '../../common/validation.js';

export const EXPENSE_CATEGORIES = ['SERVER', 'AI', 'STORAGE', 'DOMAIN', 'EMAIL', 'PAYMENT_FEES', 'MARKETING', 'TAXES', 'OTHER'] as const;
export type ExpenseCategoryCode = (typeof EXPENSE_CATEGORIES)[number];
const CURRENCIES = ['BOB', 'USD'] as const;
export const EXPENSE_BILLINGS = ['ONE_TIME', 'PREPAID', 'RECURRING'] as const;
const PERIODS = ['today', 'last7', 'this_month', 'last_month', 'this_year', 'custom'] as const;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MONEY = /^\d{1,9}(\.\d{1,2})?$/;
const RATE = /^\d{1,4}(\.\d{1,4})?$/;
const commaToDot = ({ value }: { value: unknown }): unknown => (typeof value === 'string' ? value.trim().replace(',', '.') : value);
const blankToNull = ({ value }: { value: unknown }): unknown => (typeof value === 'string' && value.trim() === '' ? null : commaToDot({ value }));

export class ExpensesQueryDto {
  @ApiPropertyOptional({ enum: PERIODS }) @IsOptional() @IsIn(PERIODS) period?: (typeof PERIODS)[number];
  @ApiPropertyOptional() @IsOptional() @Matches(DATE) from?: string;
  @ApiPropertyOptional() @IsOptional() @Matches(DATE) to?: string;
  @ApiPropertyOptional({ enum: EXPENSE_CATEGORIES }) @IsOptional() @IsIn(EXPENSE_CATEGORIES) category?: ExpenseCategoryCode;
}

export class CreateExpenseDto {
  @ApiProperty({ example: '2026-11-22' }) @Matches(DATE, { message: 'Fecha no válida.' }) spentOn!: string;
  @ApiPropertyOptional({ enum: EXPENSE_BILLINGS, default: 'ONE_TIME', description: 'Único, prepago (cubre un periodo) o recurrente (se paga cada cierto tiempo)' }) @IsOptional() @IsIn(EXPENSE_BILLINGS, { message: 'Elige el tipo de pago.' }) billing?: (typeof EXPENSE_BILLINGS)[number];
  @ApiPropertyOptional({ nullable: true, example: '2026-11-21', description: 'Prepago: desde qué fecha cubre el pago' }) @Transform(blankToNull) @IsOptional() @Matches(DATE, { message: 'Fecha de inicio no válida.' }) serviceFrom?: string | null;
  @ApiPropertyOptional({ nullable: true, example: '2026-12-20', description: 'Prepago: hasta qué fecha cubre. Recurrente: fecha del próximo pago. Se usa para el recordatorio.' }) @Transform(blankToNull) @IsOptional() @Matches(DATE, { message: 'Fecha de vencimiento no válida.' }) dueOn?: string | null;
  @ApiProperty({ example: 'Saldo de IA (50 USD)' }) @Trim() @IsString() @Length(2, 120, { message: 'El concepto debe tener entre 2 y 120 caracteres.' }) concept!: string;
  @ApiProperty({ enum: EXPENSE_CATEGORIES }) @IsIn(EXPENSE_CATEGORIES, { message: 'Elige una categoría.' }) category!: ExpenseCategoryCode;
  @ApiPropertyOptional({ nullable: true, example: 'TeamSocLo' }) @TrimToNull() @IsOptional() @IsString() @MaxLength(80) provider?: string | null;
  @ApiProperty({ example: '50.00', description: 'Monto en la moneda indicada' }) @Transform(commaToDot) @Matches(MONEY, { message: 'Ingresa un monto válido, por ejemplo 100 o 99.50.' }) amount!: string;
  @ApiProperty({ enum: CURRENCIES }) @IsIn(CURRENCIES) currency!: (typeof CURRENCIES)[number];
  @ApiPropertyOptional({ nullable: true, example: '2', description: 'Bs pagados por cada USD. Obligatorio si la moneda es USD.' }) @Transform(blankToNull) @IsOptional() @Matches(RATE, { message: 'Tipo de cambio no válido, por ejemplo 6.96.' }) exchangeRate?: string | null;
  @ApiPropertyOptional({ nullable: true }) @TrimToNull() @IsOptional() @IsString() @MaxLength(500) note?: string | null;
  @ApiPropertyOptional({ description: 'Gasto prepago o recurrente que este pago renueva; su recordatorio se cierra' }) @Transform(blankToNull) @IsOptional() @IsUUID(undefined, { message: 'Gasto a renovar no válido.' }) renewsId?: string | null;
}

export class UpdateExpenseDto extends PartialType(OmitType(CreateExpenseDto, ['renewsId'] as const)) {}
