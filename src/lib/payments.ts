export const PAYMENT_METHODS = ["bank_transfer", "store_payment"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  bank_transfer: "Havale / EFT (FAST)",
  store_payment: "Mağazada Ödeme",
};
export function canPayWith(method: PaymentMethod, delivery: string): boolean {
  return method === "bank_transfer" || delivery === "store_pickup";
}
