import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, IsUUID, Length, Matches, Max, Min, MaxLength } from 'class-validator';
import { Trim, TrimToNull } from '../../common/validation.js';
import { AI_CREDIT_PROVIDERS } from './expense-ai.js';
import { EXPENSE_CATEGORIES, type ExpenseCategoryCode } from './expense-categories.js';
import { MAX_REMIND_DAYS, MAX_REPEAT_MONTHS } from './expense-schedule.js';

export type { ExpenseCategoryCode };

const CURRENCIES = ['BOB', 'USD'] as const;
export const EXPENSE_BILLINGS = ['ONE_TIME', 'PREPAID', 'POSTPAID'] as const;
const STATUSES = ['PAID', 'PENDING'] as const;
const PERIODS = ['today', 'last7', 'this_month', 'last_month', 'this_year', 'custom'] as const;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MONEY = /^\d{1,9}(\.\d{1,2})?$/;
const RATE = /^\d{1,4}(\.\d{1,4})?$/;
const commaToDot = ({ value }: { value: unknown }): unknown => (typeof value === 'string' ? value.trim().replace(',', '.') : value);
const blankToNull = ({ value }: { value: unknown }): unknown => (typeof value === 'string' && value.trim() === '' ? null : commaToDot({ value }));
const toIntOrNull = ({ value }: { value: unknown }): unknown =>
  value === '' || value === null || value === undefined ? null : typeof value === 'string' ? Number(value) : value;

export class ExpensesQueryDto {
  @ApiPropertyOptional({ enum: PERIODS }) @IsOptional() @IsIn(PERIODS) period?: (typeof PERIODS)[number];
  @ApiPropertyOptional() @IsOptional() @Matches(DATE) from?: string;
  @ApiPropertyOptional() @IsOptional() @Matches(DATE) to?: string;
  @ApiPropertyOptional({ enum: EXPENSE_CATEGORIES }) @IsOptional() @IsIn(EXPENSE_CATEGORIES) category?: ExpenseCategoryCode;
}

class ExpenseMoneyDto {
  @ApiProperty({ example: '50.00', description: 'Monto en la moneda indicada. Si el gasto queda pendiente, es el monto aproximado.' })
  @Transform(commaToDot)
  @Matches(MONEY, { message: 'Ingresa un monto válido, por ejemplo 100 o 99.50.' })
  amount!: string;
  @ApiProperty({ enum: CURRENCIES }) @IsIn(CURRENCIES) currency!: (typeof CURRENCIES)[number];
  @ApiPropertyOptional({ nullable: true, example: '2', description: 'Bs pagados por cada USD. Obligatorio si se pagó en USD.' })
  @Transform(blankToNull)
  @IsOptional()
  @Matches(RATE, { message: 'Tipo de cambio no válido, por ejemplo 6.96.' })
  exchangeRate?: string | null;
  @ApiPropertyOptional({ nullable: true }) @TrimToNull() @IsOptional() @IsString() @MaxLength(500) note?: string | null;
}

export class CreateExpenseDto extends ExpenseMoneyDto {
  @ApiPropertyOptional({ enum: STATUSES, default: 'PAID', description: 'PENDING solo para postpagos que aún no se pagaron' })
  @IsOptional()
  @IsIn(STATUSES)
  status?: (typeof STATUSES)[number];
  @ApiPropertyOptional({ nullable: true, example: '2026-11-22', description: 'Fecha de pago. No aplica a un gasto pendiente.' })
  @Transform(blankToNull)
  @IsOptional()
  @Matches(DATE, { message: 'Fecha de pago no válida.' })
  spentOn?: string | null;
  @ApiPropertyOptional({
    enum: EXPENSE_BILLINGS,
    description:
      'Único, prepago (paga por adelantado un periodo que vence) o postpago (paga un periodo ya usado). Debe ser uno de los que admite la categoría; si falta, se usa el de la categoría.',
  })
  @IsOptional()
  @IsIn(EXPENSE_BILLINGS, { message: 'Elige el tipo de pago.' })
  billing?: (typeof EXPENSE_BILLINGS)[number];
  @ApiPropertyOptional({ nullable: true, example: 1, description: 'Cada cuántos meses se repite. Vacío si no se repite.' })
  @Transform(toIntOrNull)
  @IsOptional()
  @IsInt({ message: 'Elige cada cuánto se repite.' })
  @Min(1)
  @Max(MAX_REPEAT_MONTHS)
  repeatMonths?: number | null;
  @ApiPropertyOptional({ nullable: true, example: 7, description: 'Avisar estos días antes del vencimiento. Vacío para no avisar.' })
  @Transform(toIntOrNull)
  @IsOptional()
  @IsInt({ message: 'Elige con cuántos días de anticipación avisar.' })
  @Min(1)
  @Max(MAX_REMIND_DAYS)
  remindDays?: number | null;
  @ApiPropertyOptional({ nullable: true, example: '2026-11-21', description: 'Inicio del periodo que cubre (prepago) o que se usó (postpago)' })
  @Transform(blankToNull)
  @IsOptional()
  @Matches(DATE, { message: 'Fecha de inicio no válida.' })
  serviceFrom?: string | null;
  @ApiPropertyOptional({
    nullable: true,
    example: '2026-12-20',
    description: 'Fin del periodo: es la fecha de vencimiento (del servicio en un prepago, de la factura en un postpago)',
  })
  @Transform(blankToNull)
  @IsOptional()
  @Matches(DATE, { message: 'Fecha de fin no válida.' })
  serviceTo?: string | null;
  @ApiPropertyOptional({ nullable: true, example: '2026-12-28', description: 'Se ignora: en un postpago el vencimiento es serviceTo' })
  @Transform(blankToNull)
  @IsOptional()
  @Matches(DATE, { message: 'Fecha límite no válida.' })
  dueOn?: string | null;
  @ApiProperty({ example: 'Saldo de IA (50 USD)' })
  @Trim()
  @IsString()
  @Length(2, 120, { message: 'El concepto debe tener entre 2 y 120 caracteres.' })
  concept!: string;
  @ApiProperty({ enum: EXPENSE_CATEGORIES }) @IsIn(EXPENSE_CATEGORIES, { message: 'Elige una categoría.' }) category!: ExpenseCategoryCode;
  @ApiPropertyOptional({ nullable: true, example: 'TeamSocLo' }) @TrimToNull() @IsOptional() @IsString() @MaxLength(80) provider?: string | null;
  @ApiPropertyOptional({
    enum: AI_CREDIT_PROVIDERS,
    nullable: true,
    description: 'Solo categoría IA: anthropic (crédito que dura hasta agotarse) o teamsoclo (crédito con fecha de vencimiento)',
  })
  @Transform(blankToNull)
  @IsOptional()
  @IsIn(AI_CREDIT_PROVIDERS, { message: 'Elige el proveedor de IA: Claude o TeamSocLo.' })
  aiProvider?: (typeof AI_CREDIT_PROVIDERS)[number] | null;
  @ApiPropertyOptional({ nullable: true, example: '50', description: 'Solo categoría IA: dólares de crédito cargados (lo que se consume a precio de lista)' })
  @Transform(blankToNull)
  @IsOptional()
  @Matches(MONEY, { message: 'Ingresa el crédito en USD, por ejemplo 50.' })
  creditUsd?: string | null;
  @ApiPropertyOptional({ description: 'Prepago que este pago renueva; su recordatorio se cierra' })
  @Transform(blankToNull)
  @IsOptional()
  @IsUUID(undefined, { message: 'Gasto a renovar no válido.' })
  renewsId?: string | null;
}

export class UpdateExpenseDto extends PartialType(OmitType(CreateExpenseDto, ['renewsId', 'status'] as const)) {}

export class PayExpenseDto extends ExpenseMoneyDto {
  @ApiProperty({ example: '2026-12-02' }) @Matches(DATE, { message: 'Fecha de pago no válida.' }) spentOn!: string;
}
