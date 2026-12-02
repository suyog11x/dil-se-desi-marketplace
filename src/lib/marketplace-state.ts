import type { Product } from "@/lib/marketplace-data";

export type OrderStatus = "New" | "Accepted" | "Preparing" | "Ready for Pickup" | "Completed";

export type CartLine = {
  id: string;
  productId: string;
  vendorId: string;
  name: string;
  image: string;
  quantity: number;
  unitPrice: number;
  selections: Record<string, string>;
  specialInstructions: string;
};

export const getCartLineUnitPrice = (
  product: Product,
  selections: Record<string, string>,
) =>
  product.price +
  product.options.reduce((total, group) => {
    const selected = selections[group.label];
    const option = group.options.find((item) => item.name === selected);
    return total + (option?.priceDelta ?? 0);
  }, 0);

export const makeCartLine = (
  product: Product,
  selections: Record<string, string>,
  quantity = 1,
  specialInstructions = "",
): CartLine => {
  const sortedSelections = Object.fromEntries(
    Object.entries(selections).sort(([first], [second]) => first.localeCompare(second)),
  );
  const id = `${product.id}::${Object.entries(sortedSelections)
    .map(([group, option]) => `${group}=${option}`)
    .join("|")}::${specialInstructions.trim()}`;

  return {
    id,
    productId: product.id,
    vendorId: product.vendorId,
    name: product.name,
    image: product.image,
    quantity,
    unitPrice: getCartLineUnitPrice(product, selections),
    selections: sortedSelections,
    specialInstructions: specialInstructions.trim(),
  };
};

export const calculateCartSubtotal = (lines: CartLine[]) =>
  lines.reduce((subtotal, line) => subtotal + line.unitPrice * line.quantity, 0);

export const getNextOrderStatus = (status: OrderStatus): OrderStatus => {
  const sequence: OrderStatus[] = ["New", "Accepted", "Preparing", "Ready for Pickup", "Completed"];
  const currentIndex = sequence.indexOf(status);
  return currentIndex >= 0 ? sequence[currentIndex + 1] ?? status : status;
};