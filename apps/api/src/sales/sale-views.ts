import type { Prisma } from '../generated/prisma/client.js';
import type { LockedVariant } from '../inventory/inventory.service.js';
import type { CartDto } from './dto.js';
import { formatSaleNumber, fromCents, type SaleTotals, toCents } from './sale-math.js';

export const SALE_DETAIL_INCLUDE = {
  items: { orderBy: { position: 'asc' } },
  seller: { select: { id: true, name: true } },
  cancellation: { include: { user: { select: { name: true } } } },
  store: { select: { name: true, city: true, whatsapp: true, address: true, logoUrl: true, primaryColor: true } },
} satisfies Prisma.SaleInclude;

export type SaleWithDetail = Prisma.SaleGetPayload<{ include: typeof SALE_DETAIL_INCLUDE }>;

export interface PricedLine {
  variant: Pick<LockedVariant, 'id' | 'productId' | 'productName' | 'sku' | 'size' | 'color' | 'stock' | 'salePrice' | 'productStatus'>;
  quantity: number;
  discount: CartDto['items'][number]['discount'];
}

const money = (d: { toFixed(n: number): string } | null | undefined) => (d == null ? null : d.toFixed(2));

export function totalsView(lines: PricedLine[], totals: SaleTotals, dto: CartDto) {
  return {
    items: lines.map((l, i) => {
      const r = totals.lines[i]!;
      return {
        variantId: l.variant.id,
        productId: l.variant.productId,
        productName: l.variant.productName,
        sku: l.variant.sku,
        size: l.variant.size,
        color: l.variant.color,
        available: l.variant.stock,
        quantity: l.quantity,
        unitPrice: fromCents(r.unitPriceCents),
        discount: l.discount ?? null,
        unitDiscount: fromCents(r.unitDiscountCents),
        finalUnitPrice: fromCents(r.finalUnitPriceCents),
        lineTotal: fromCents(r.lineTotalCents),
      };
    }),
    subtotal: fromCents(totals.subtotalCents),
    itemsDiscount: fromCents(totals.itemsDiscountCents),
    discount: dto.discount ?? null,
    discountAmount: fromCents(totals.discountCents),
    total: fromCents(totals.totalCents),
    units: totals.units,
  };
}

export function saleView(sale: SaleWithDetail) {
  return {
    id: sale.id,
    number: formatSaleNumber(sale.number),
    status: sale.status,
    createdAt: sale.createdAt,
    seller: sale.seller,
    paymentMethod: sale.paymentMethod,
    paymentConfirmed: sale.paymentConfirmed,
    amountReceived: money(sale.amountReceived),
    changeGiven: money(sale.changeGiven),
    subtotal: sale.subtotal.toFixed(2),
    itemsDiscount: sale.itemsDiscount.toFixed(2),
    discountType: sale.discountType,
    discountValue: money(sale.discountValue),
    discountAmount: sale.discountAmount.toFixed(2),
    total: sale.total.toFixed(2),
    unitCount: sale.unitCount,
    items: sale.items.map((i) => ({
      id: i.id,
      productId: i.productId,
      variantId: i.variantId,
      productName: i.productName,
      sku: i.sku,
      size: i.size,
      color: i.color,
      quantity: i.quantity,
      unitPrice: i.unitPrice.toFixed(2),
      discountType: i.discountType,
      discountValue: money(i.discountValue),
      unitDiscount: i.unitDiscount.toFixed(2),
      finalUnitPrice: i.finalUnitPrice.toFixed(2),
      lineTotal: i.lineTotal.toFixed(2),
    })),
    cancellation: sale.cancellation
      ? {
          reason: sale.cancellation.reason,
          notes: sale.cancellation.notes,
          restockedUnits: sale.cancellation.restockedUnits,
          user: sale.cancellation.user.name,
          createdAt: sale.cancellation.createdAt,
        }
      : null,
  };
}

export function receiptView(sale: SaleWithDetail, isPublic: boolean) {
  const view = saleView(sale);
  return {
    number: view.number,
    status: view.status,
    createdAt: view.createdAt,
    canceledAt: sale.canceledAt,
    seller: isPublic ? sale.seller.name.split(' ')[0] : sale.seller.name,
    store: {
      name: sale.store.name,
      city: sale.store.city,
      whatsapp: sale.store.whatsapp,
      address: sale.store.address,
      primaryColor: sale.store.primaryColor,
    },
    items: view.items.map(({ id: _id, productId: _p, variantId: _v, ...rest }) => rest),
    subtotal: view.subtotal,
    itemsDiscount: view.itemsDiscount,
    discountType: view.discountType,
    discountValue: view.discountValue,
    discountAmount: view.discountAmount,
    total: view.total,
    unitCount: view.unitCount,
    paymentMethod: view.paymentMethod,
    amountReceived: view.amountReceived,
    changeGiven: view.changeGiven,
    notice: 'Comprobante interno de venta. No es una factura fiscal.',
  };
}

export function saleItemRows(tenantId: string, lines: PricedLine[], totals: SaleTotals, nets: number[], locked: Map<string, LockedVariant>) {
  return lines.map((line, i) => {
    const r = totals.lines[i]!;
    const source = locked.get(line.variant.id)!;
    return {
      tenantId,
      productId: line.variant.productId,
      variantId: line.variant.id,
      position: i,
      productName: line.variant.productName,
      sku: line.variant.sku,
      size: line.variant.size,
      color: line.variant.color,
      quantity: line.quantity,
      unitPrice: fromCents(r.unitPriceCents),
      discountType: line.discount?.type ?? null,
      discountValue: line.discount ? fromCents(toCents(line.discount.value)) : null,
      unitDiscount: fromCents(r.unitDiscountCents),
      finalUnitPrice: fromCents(r.finalUnitPriceCents),
      lineTotal: fromCents(r.lineTotalCents),
      netTotal: fromCents(nets[i]!),
      unitCost: source.purchasePrice,
      categoryId: source.categoryId,
      categoryName: source.categoryName,
    };
  });
}
