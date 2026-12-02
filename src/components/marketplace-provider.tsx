import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { initialProducts, vendors, type Product } from "@/lib/marketplace-data";
import {
  calculateCartSubtotal,
  makeCartLine,
  type CartLine,
  type OrderStatus,
} from "@/lib/marketplace-state";

export type { OrderStatus } from "@/lib/marketplace-state";

export type MarketplaceOrder = {
  id: string;
  vendorId: string;
  vendorName: string;
  customerName: string;
  customerPhone: string;
  pickupDate: string;
  pickupSlot: string;
  createdAt: string;
  status: OrderStatus;
  lines: CartLine[];
  total: number;
};

type SavedMarketplace = {
  inventory: Product[];
  cart: CartLine[];
  orders: MarketplaceOrder[];
  mode: "customer" | "vendor";
  location: string;
};

type MarketplaceContextValue = SavedMarketplace & {
  hydrated: boolean;
  addToCart: (
    product: Product,
    selections: Record<string, string>,
    specialInstructions?: string,
  ) => "added" | "sold-out" | "limit";
  updateQuantity: (lineId: string, delta: number) => void;
  removeCartLine: (lineId: string) => void;
  removeCartForVendor: (vendorId: string) => void;
  createOrder: (details: {
    vendorId: string;
    customerName: string;
    customerPhone: string;
    pickupDate: string;
    pickupSlot: string;
  }) => MarketplaceOrder | null;
  setOrderStatus: (orderId: string, status: OrderStatus) => void;
  saveProduct: (product: Product) => void;
  removeProduct: (productId: string) => void;
  setProductStock: (productId: string, inStock: boolean) => void;
  setMode: (mode: "customer" | "vendor") => void;
  setLocation: (location: string) => void;
};

const STORAGE_KEY = "dil-se-desi-marketplace-v1";

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

function readSavedMarketplace(): Partial<SavedMarketplace> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<SavedMarketplace>) : {};
  } catch {
    return {};
  }
}

export function MarketplaceProvider({ children }: { children: ReactNode }) {
  const [inventory, setInventory] = useState<Product[]>(initialProducts);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [orders, setOrders] = useState<MarketplaceOrder[]>([]);
  const [mode, setMode] = useState<"customer" | "vendor">("customer");
  const [location, setLocation] = useState("Bengaluru, Karnataka");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = readSavedMarketplace();
    if (Array.isArray(saved.inventory)) setInventory(saved.inventory);
    if (Array.isArray(saved.cart)) setCart(saved.cart);
    if (Array.isArray(saved.orders)) setOrders(saved.orders);
    if (saved.mode === "customer" || saved.mode === "vendor") setMode(saved.mode);
    if (typeof saved.location === "string") setLocation(saved.location);
    setHydrated(true);

    const syncOtherTab = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const next = JSON.parse(event.newValue) as Partial<SavedMarketplace>;
        if (Array.isArray(next.inventory)) setInventory(next.inventory);
        if (Array.isArray(next.cart)) setCart(next.cart);
        if (Array.isArray(next.orders)) setOrders(next.orders);
        if (next.mode === "customer" || next.mode === "vendor") setMode(next.mode);
        if (typeof next.location === "string") setLocation(next.location);
      } catch {
        // Ignore an invalid update from another tab and retain the current session.
      }
    };

    window.addEventListener("storage", syncOtherTab);
    return () => window.removeEventListener("storage", syncOtherTab);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const saved: SavedMarketplace = { inventory, cart, orders, mode, location };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }, [cart, hydrated, inventory, location, mode, orders]);

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      inventory,
      cart,
      orders,
      mode,
      location,
      hydrated,
      setMode,
      setLocation,
      addToCart: (product, selections, specialInstructions = "") => {
        const current = inventory.find((item) => item.id === product.id);
        if (!current?.inStock || current.stockCount < 1) return "sold-out";
        const newLine = makeCartLine(current, selections, 1, specialInstructions);
        const currentLine = cart.find((line) => line.id === newLine.id);
        if ((currentLine?.quantity ?? 0) + 1 > current.stockCount) return "limit";
        setCart((previous) => {
          const exists = previous.find((line) => line.id === newLine.id);
          return exists
            ? previous.map((line) =>
                line.id === newLine.id ? { ...line, quantity: line.quantity + 1 } : line,
              )
            : [...previous, newLine];
        });
        return "added";
      },
      updateQuantity: (lineId, delta) => {
        setCart((previous) =>
          previous
            .map((line) => {
              if (line.id !== lineId) return line;
              const product = inventory.find((item) => item.id === line.productId);
              const maxQuantity = product?.stockCount ?? line.quantity;
              return { ...line, quantity: Math.min(maxQuantity, line.quantity + delta) };
            })
            .filter((line) => line.quantity > 0),
        );
      },
      removeCartLine: (lineId) => setCart((previous) => previous.filter((line) => line.id !== lineId)),
      removeCartForVendor: (vendorId) =>
        setCart((previous) => previous.filter((line) => line.vendorId !== vendorId)),
      createOrder: (details) => {
        const lines = cart.filter((line) => line.vendorId === details.vendorId);
        const vendor = vendors.find((item) => item.id === details.vendorId);
        if (lines.length === 0 || !vendor) return null;

        const order: MarketplaceOrder = {
          ...details,
          id: `DSD-${Date.now().toString().slice(-6)}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
          vendorName: vendor.name,
          createdAt: new Date().toISOString(),
          status: "New",
          lines,
          total: calculateCartSubtotal(lines),
        };

        setOrders((previous) => [order, ...previous]);
        setInventory((previous) =>
          previous.map((product) => {
            const ordered = lines
              .filter((line) => line.productId === product.id)
              .reduce((sum, line) => sum + line.quantity, 0);
            if (ordered === 0) return product;
            const stockCount = Math.max(0, product.stockCount - ordered);
            return { ...product, stockCount, inStock: stockCount > 0 };
          }),
        );
        setCart((previous) => previous.filter((line) => line.vendorId !== details.vendorId));
        return order;
      },
      setOrderStatus: (orderId, status) =>
        setOrders((previous) =>
          previous.map((order) => (order.id === orderId ? { ...order, status } : order)),
        ),
      saveProduct: (product) =>
        setInventory((previous) => {
          const exists = previous.some((item) => item.id === product.id);
          return exists
            ? previous.map((item) => (item.id === product.id ? product : item))
            : [product, ...previous];
        }),
      removeProduct: (productId) => {
        setInventory((previous) => previous.filter((product) => product.id !== productId));
        setCart((previous) => previous.filter((line) => line.productId !== productId));
      },
      setProductStock: (productId, inStock) =>
        setInventory((previous) =>
          previous.map((product) => {
            if (product.id !== productId) return product;
            const stockCount = inStock ? Math.max(product.stockCount, 1) : 0;
            return { ...product, inStock, stockCount };
          }),
        ),
    }),
    [cart, hydrated, inventory, location, mode, orders],
  );

  return <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>;
}

export function useMarketplace() {
  const context = useContext(MarketplaceContext);
  if (!context) throw new Error("useMarketplace must be used inside MarketplaceProvider");
  return context;
}