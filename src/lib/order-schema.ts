import { z } from "zod";

/**
 * Контракт ответа API `GET /api/v1/orders/{ключ}`.
 * Те же JSON лежат в public/demo — статичное демо работает на тех же данных.
 */

export const STAGES = [
  "received",
  "matching",
  "offer_ready",
  "preparing",
  "shipped",
  "completed",
] as const;

export const stageSchema = z.enum(STAGES);
export const paymentStatusSchema = z.enum(["not_invoiced", "unpaid", "paid"]);
export const itemStatusSchema = z.enum(["matched", "pending"]);

const kopecks = z.number().int().nonnegative();

export const orderItemSchema = z.object({
  position: z.number().int().positive(),
  status: itemStatusSchema,
  clientName: z.string(),
  quantity: z.number().int().nonnegative(),
  unit: z.string(),
  supplierName: z.string().nullable(),
  supplierSku: z.string().nullable(),
  unitPriceKopecks: kopecks.nullable(),
  lineTotalKopecks: kopecks.nullable(),
  shippingEta: z.string().nullable(),
});

export const payerSchema = z.object({
  name: z.string(),
  inn: z.string(),
  kpp: z.string().nullable(),
  address: z.string(),
  email: z.string(),
  isFictional: z.boolean(),
  note: z.string().nullable(),
});

export const invoiceSchema = z.object({
  number: z.string(),
  filename: z.string(),
  amountKopecks: kopecks,
  positionsCount: z.number().int().nonnegative(),
  isPaid: z.boolean(),
  isTraining: z.boolean(),
  note: z.string().nullable(),
  downloadUrl: z.string().nullable(),
});

export const buyerActionSchema = z.object({
  type: z.literal("pay_invoice"),
  required: z.boolean(),
});

export const orderSchema = z.object({
  number: z.string(),
  stage: stageSchema,
  paymentStatus: paymentStatusSchema,
  processedCount: z.number().int().nonnegative(),
  totalCount: z.number().int().nonnegative(),
  currency: z.string(),
  totalKopecks: kopecks,
  isTotalFinal: z.boolean(),
  buyerAction: buyerActionSchema.nullable(),
  payer: payerSchema,
  invoice: invoiceSchema.nullable(),
  items: z.array(orderItemSchema),
});

export const orderResponseSchema = z.object({ data: orderSchema });

export type Stage = z.infer<typeof stageSchema>;
export type PaymentStatus = z.infer<typeof paymentStatusSchema>;
export type OrderItem = z.infer<typeof orderItemSchema>;
export type Payer = z.infer<typeof payerSchema>;
export type Invoice = z.infer<typeof invoiceSchema>;
export type BuyerAction = z.infer<typeof buyerActionSchema>;
export type Order = z.infer<typeof orderSchema>;
