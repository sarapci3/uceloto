// Checkout and cart writes share the same limits.
export const MAX_CART_LINES = 50;
export const MAX_ITEM_QUANTITY = 20;
export const BACKORDER_LIMIT = 5;

export function quantityLimit(stock: number): number {
  return stock > 0 ? Math.min(stock, MAX_ITEM_QUANTITY) : BACKORDER_LIMIT;
}

export type CartLineInput = { partId: number; quantity: number };
export type CheckoutSelection = { sessionId: string | null; items: CartLineInput[] };
