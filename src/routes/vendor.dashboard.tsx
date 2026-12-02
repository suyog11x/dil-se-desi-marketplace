import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  Boxes,
  Check,
  CircleDollarSign,
  Clock3,
  PackagePlus,
  Pencil,
  Plus,
  ShoppingBasket,
  Store,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useMarketplace, type MarketplaceOrder } from "@/components/marketplace-provider";
import {
  categoryName,
  formatRupees,
  marketCategories,
  vendors,
  type MarketCategoryId,
  type Product,
} from "@/lib/marketplace-data";
import { getNextOrderStatus } from "@/lib/marketplace-state";

const productPhotos = [
  { value: "/images/market-hero.jpg", label: "Benne dosa stall" },
  { value: "/images/chaat-stall.jpg", label: "Namma chaat counter" },
  { value: "/images/handloom-studio.jpg", label: "Handloom studio" },
  { value: "/images/pottery-studio.jpg", label: "Pottery studio" },
  { value: "/images/desi-pickles.jpg", label: "Pickle kitchen" },
];

type ProductFormState = {
  name: string;
  description: string;
  category: MarketCategoryId;
  price: string;
  stockCount: string;
  image: string;
  optionsText: string;
};

const emptyProductForm = (): ProductFormState => ({
  name: "",
  description: "",
  category: "street-food",
  price: "",
  stockCount: "1",
  image: "/images/market-hero.jpg",
  optionsText: "",
});

const optionsToText = (product?: Product) =>
  product?.options.map((group) => `${group.label}=${group.options.map((option) => `${option.name}:${option.priceDelta}`).join(", ")}`).join("; ") ?? "";

const statusVerb: Record<string, string> = {
  New: "Accept order",
  Accepted: "Start preparing",
  Preparing: "Mark ready for pickup",
  "Ready for Pickup": "Complete pickup",
};

export const Route = createFileRoute("/vendor/dashboard")({
  head: () => ({
    meta: [
      { title: "Vendor dashboard | DIL SE DESI" },
      { name: "description", content: "Manage your neighborhood storefront, products, availability and pickup orders." },
      { property: "og:title", content: "Vendor dashboard | DIL SE DESI" },
      { property: "og:description", content: "Update inventory and move customer pickup orders along." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VendorDashboard,
});

function VendorDashboard() {
  const { inventory, orders, setMode, setOrderStatus, setProductStock, saveProduct, removeProduct } = useMarketplace();
  const [vendorId, setVendorId] = useState(vendors[0]?.id ?? "");
  const [activeTab, setActiveTab] = useState("overview");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>();
  const selectedVendor = vendors.find((vendor) => vendor.id === vendorId);
  const products = inventory.filter((product) => product.vendorId === vendorId);
  const vendorOrders = orders.filter((order) => order.vendorId === vendorId);
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayOrders = vendorOrders.filter((order) => order.createdAt.slice(0, 10) === todayKey);
  const todaySales = todayOrders.reduce((total, order) => total + order.total, 0);
  const pendingOrders = vendorOrders.filter((order) => order.status !== "Completed");
  const availableCount = products.filter((product) => product.inStock).length;
  const soldOutCount = products.length - availableCount;

  useEffect(() => setMode("vendor"), [setMode]);

  const openNewProduct = () => {
    setEditingProduct(undefined);
    setEditorOpen(true);
  };
  const openProduct = (product: Product) => {
    setEditingProduct(product);
    setEditorOpen(true);
  };
  const save = (product: Product) => {
    saveProduct(product);
    setEditorOpen(false);
    toast.success(editingProduct ? "Product details updated." : "Product added to your storefront.");
  };
  const nextStatus = (order: MarketplaceOrder) => getNextOrderStatus(order.status);

  return (
    <main className="mx-auto min-h-[72vh] max-w-7xl px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
      <div className="mb-8 flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-terracotta"><Store className="size-3.5" /> The maker's desk</p>
          <h1 className="font-display text-4xl text-foreground sm:text-5xl">Your shop, at a glance.</h1>
          <p className="mt-2 text-sm text-muted-foreground">Keep the good things moving, one neighbour at a time.</p>
        </div>
        <div className="w-full sm:w-72">
          <Label htmlFor="store-select" className="mb-2 block text-xs text-muted-foreground">Storefront</Label>
          <Select value={vendorId} onValueChange={setVendorId}>
            <SelectTrigger id="store-select" className="bg-card"><SelectValue /></SelectTrigger>
            <SelectContent>
              {vendors.map((vendor) => <SelectItem key={vendor.id} value={vendor.id}>{vendor.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedVendor ? (
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-l-4 border-mustard bg-ivory px-4 py-3 sm:px-5">
          <p className="text-sm text-foreground"><span className="font-semibold">{selectedVendor.name}</span> <span className="text-muted-foreground">· {selectedVendor.location}</span></p>
          <Button asChild size="sm" variant="outline"><Link to="/vendors/$vendorId" params={{ vendorId }}>View storefront <ArrowRight className="size-3.5" /></Link></Button>
        </div>
      ) : null}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-7 h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b border-border bg-transparent p-0 sm:w-auto">
          <TabsTrigger value="overview" className="rounded-none border-b-2 border-transparent px-4 py-3 data-[state=active]:border-forest data-[state=active]:bg-transparent data-[state=active]:shadow-none">Overview</TabsTrigger>
          <TabsTrigger value="inventory" className="rounded-none border-b-2 border-transparent px-4 py-3 data-[state=active]:border-forest data-[state=active]:bg-transparent data-[state=active]:shadow-none">Inventory <span className="ml-1 text-xs text-muted-foreground">{products.length}</span></TabsTrigger>
          <TabsTrigger value="orders" className="rounded-none border-b-2 border-transparent px-4 py-3 data-[state=active]:border-forest data-[state=active]:bg-transparent data-[state=active]:shadow-none">Orders <span className="ml-1 text-xs text-muted-foreground">{vendorOrders.length}</span></TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-0">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Metric icon={<ShoppingBasket />} label="Today's orders" value={String(todayOrders.length)} note={`${pendingOrders.length} still in progress`} />
            <Metric icon={<CircleDollarSign />} label="Today's sales" value={formatRupees(todaySales)} note={`${vendorOrders.length} orders total`} />
            <Metric icon={<Boxes />} label="Available products" value={String(availableCount)} note="Ready to be picked" />
            <Metric icon={<Clock3 />} label="Sold-out products" value={String(soldOutCount)} note="Update stock when ready" />
          </div>

          <section className="mt-10">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div><p className="text-xs font-bold uppercase tracking-[0.13em] text-terracotta">Needs a little love</p><h2 className="mt-1 font-display text-2xl text-foreground">Recent orders</h2></div>
              <Button variant="link" onClick={() => setActiveTab("orders")}>All orders <ArrowRight className="size-4" /></Button>
            </div>
            {vendorOrders.length ? (
              <div className="divide-y divide-border border-y border-border">
                {vendorOrders.slice(0, 3).map((order) => <OrderRow key={order.id} order={order} onStatus={() => setOrderStatus(order.id, nextStatus(order))} />)}
              </div>
            ) : <EmptyDashboard title="Your first order is just around the corner." text="Products that are in stock can be discovered and picked up by nearby customers." />}
          </section>
        </TabsContent>

        <TabsContent value="inventory" className="mt-0">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-xs font-bold uppercase tracking-[0.13em] text-terracotta">Stockroom</p><h2 className="mt-1 font-display text-2xl text-foreground">Your products</h2></div>
            <Button onClick={openNewProduct}><Plus className="size-4" /> Add product</Button>
          </div>
          {products.length ? (
            <div className="divide-y divide-border border-y border-border">
              {products.map((product) => (
                <div key={product.id} className="grid grid-cols-[56px_1fr_auto] items-center gap-3 py-4 sm:grid-cols-[72px_1fr_auto_auto] sm:gap-5">
                  <img src={product.image} alt="" className="size-14 object-cover sm:size-[72px]" />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{product.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{categoryName(product.category)} · {formatRupees(product.price)}</p>
                    <p className={`mt-1 text-xs font-semibold ${product.inStock ? "text-forest" : "text-terracotta"}`}>{product.inStock ? `${product.stockCount} available` : "Sold out"}</p>
                  </div>
                  <div className="col-span-3 flex items-center justify-between gap-3 sm:col-span-1 sm:justify-end">
                    <Label htmlFor={`stock-${product.id}`} className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                      <Switch id={`stock-${product.id}`} checked={product.inStock} onCheckedChange={(checked) => { setProductStock(product.id, checked); toast.success(checked ? "Back in stock." : "Marked sold out."); }} />
                      {product.inStock ? "In stock" : "Sold out"}
                    </Label>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" aria-label={`Edit ${product.name}`} title="Edit product" onClick={() => openProduct(product)}><Pencil className="size-4" /></Button>
                      <Button variant="ghost" size="icon" aria-label={`Remove ${product.name}`} title="Remove product" onClick={() => { removeProduct(product.id); toast.success("Product removed from your storefront."); }}><Trash2 className="size-4 text-terracotta" /></Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : <EmptyDashboard title="Your storefront is waiting." text="Add a product to help nearby customers discover what you make." action={<Button onClick={openNewProduct}><PackagePlus className="size-4" /> Add your first product</Button>} />}
        </TabsContent>

        <TabsContent value="orders" className="mt-0">
          <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[0.13em] text-terracotta">From the neighbourhood</p><h2 className="mt-1 font-display text-2xl text-foreground">Pickup orders</h2></div>
          {vendorOrders.length ? (
            <div className="divide-y divide-border border-y border-border">
              {vendorOrders.map((order) => <OrderRow key={order.id} order={order} onStatus={() => setOrderStatus(order.id, nextStatus(order))} detailed />)}
            </div>
          ) : <EmptyDashboard title="No orders to pack yet." text="When a neighbour books a pickup, it will appear here with their chosen time." />}
        </TabsContent>
      </Tabs>

      <ProductEditor
        open={editorOpen}
        onOpenChange={setEditorOpen}
        product={editingProduct}
        vendorId={vendorId}
        onSave={save}
      />
    </main>
  );
}

function Metric({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: string; note: string }) {
  return (
    <section className="border border-border bg-card p-4 sm:p-5">
      <span className="mb-4 grid size-9 place-items-center bg-ivory text-forest">{icon}</span>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-2xl text-foreground sm:text-3xl">{value}</p>
      <p className="mt-1 text-[11px] text-muted-foreground">{note}</p>
    </section>
  );
}

function EmptyDashboard({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="border border-dashed border-border px-6 py-10 text-center">
      <span className="mx-auto grid size-11 place-items-center bg-ivory text-forest"><BadgeCheck className="size-5" /></span>
      <h3 className="mt-3 font-display text-xl text-foreground">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{text}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

function OrderRow({ order, onStatus, detailed = false }: { order: MarketplaceOrder; onStatus: () => void; detailed?: boolean }) {
  const date = new Date(`${order.pickupDate}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  const action = order.status === "Completed" ? null : statusVerb[order.status];
  return (
    <article className="grid gap-4 py-5 sm:grid-cols-[1fr_auto] sm:items-center">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="font-semibold text-foreground">{order.customerName}</h3>
          <span className="text-xs text-muted-foreground">{order.id}</span>
          <span className="bg-ivory px-2 py-1 text-[11px] font-bold text-forest">{order.status}</span>
        </div>
        <p className="mt-2 text-sm leading-5 text-muted-foreground">{order.lines.map((line) => `${line.name} × ${line.quantity}`).join(" · ")}</p>
        {detailed ? <p className="mt-1 text-xs text-muted-foreground">{order.customerPhone}</p> : null}
        <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-foreground">
          <span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5 text-terracotta" />{date} · {order.pickupSlot}</span>
          <span className="text-muted-foreground">·</span><span>{formatRupees(order.total)}</span>
        </p>
      </div>
      {action ? <Button onClick={onStatus} size="sm" className="w-fit">{order.status === "Ready for Pickup" ? <Check className="size-4" /> : null}{action}</Button> : <span className="text-xs font-bold text-forest">Picked up</span>}
    </article>
  );
}

function ProductEditor({
  open,
  onOpenChange,
  product,
  vendorId,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | undefined;
  vendorId: string;
  onSave: (product: Product) => void;
}) {
  const [form, setForm] = useState<ProductFormState>(emptyProductForm);
  useEffect(() => {
    if (!open) return;
    setForm(product ? {
      name: product.name,
      description: product.description,
      category: product.category,
      price: String(product.price),
      stockCount: String(product.stockCount),
      image: product.image,
      optionsText: optionsToText(product),
    } : emptyProductForm());
  }, [open, product, vendorId]);

  const setField = <K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) => setForm((previous) => ({ ...previous, [key]: value }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const price = Number(form.price);
    const stockCount = Number(form.stockCount);
    if (!form.name.trim() || !Number.isFinite(price) || price <= 0 || !Number.isInteger(stockCount) || stockCount < 0) {
      toast.error("Add a product name, a price above ₹0 and a whole-number stock count.");
      return;
    }
    const options = form.optionsText.split(";").map((groupText) => {
      const [labelText, valuesText] = groupText.split("=");
      if (!labelText || !valuesText) return null;
      const values = valuesText.split(",").map((valueText) => {
        const [nameText, priceText = "0"] = valueText.split(":");
        return { name: nameText?.trim() ?? "", priceDelta: Number(priceText) };
      }).filter((option) => option.name && Number.isFinite(option.priceDelta));
      return values.length ? { label: labelText.trim(), options: values } : null;
    }).filter((option): option is NonNullable<typeof option> => option !== null);
    const id = product?.id ?? `${form.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${Date.now().toString(36)}`;
    onSave({
      id,
      vendorId,
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      price,
      image: form.image,
      inStock: stockCount > 0,
      stockCount,
      popularity: product?.popularity ?? 50,
      options,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto border-border bg-card sm:max-w-2xl">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-2xl">{product ? "Edit product" : "Add a product"}</DialogTitle>
          <DialogDescription>Keep your storefront details current for nearby customers.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="mt-2 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-foreground sm:col-span-2"><Label htmlFor="product-name">Product name</Label><Input id="product-name" value={form.name} onChange={(event) => setField("name", event.target.value)} className="mt-2" required /></label>
          <label className="text-sm font-semibold text-foreground sm:col-span-2"><Label htmlFor="product-description">Description</Label><Textarea id="product-description" value={form.description} onChange={(event) => setField("description", event.target.value)} className="mt-2 min-h-20" maxLength={240} /></label>
          <label className="text-sm font-semibold text-foreground"><Label htmlFor="product-price">Price (₹)</Label><Input id="product-price" type="number" min="1" step="1" value={form.price} onChange={(event) => setField("price", event.target.value)} className="mt-2" required /></label>
          <label className="text-sm font-semibold text-foreground"><Label htmlFor="product-stock">Available quantity</Label><Input id="product-stock" type="number" min="0" step="1" value={form.stockCount} onChange={(event) => setField("stockCount", event.target.value)} className="mt-2" required /></label>
          <label className="text-sm font-semibold text-foreground"><Label htmlFor="product-category">Category</Label>
            <Select value={form.category} onValueChange={(value) => { const category = marketCategories.find((item) => item.id === value); if (category) setField("category", category.id); }}>
              <SelectTrigger id="product-category" className="mt-2"><SelectValue /></SelectTrigger>
              <SelectContent>{marketCategories.map((category) => <SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>)}</SelectContent>
            </Select>
          </label>
          <label className="text-sm font-semibold text-foreground"><Label htmlFor="product-photo">Product photo</Label>
            <Select value={form.image} onValueChange={(value) => setField("image", value)}>
              <SelectTrigger id="product-photo" className="mt-2"><SelectValue /></SelectTrigger>
              <SelectContent>{productPhotos.map((photo) => <SelectItem key={photo.value} value={photo.value}>{photo.label}</SelectItem>)}</SelectContent>
            </Select>
          </label>
          <label className="text-sm font-semibold text-foreground sm:col-span-2"><Label htmlFor="product-options">Custom options</Label><Input id="product-options" value={form.optionsText} onChange={(event) => setField("optionsText", event.target.value)} className="mt-2" placeholder="Size=Regular:0, Large:25; Colour=Indigo:0, Marigold:0" /></label>
          <div className="flex justify-end gap-2 border-t border-border pt-4 sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit"><Check className="size-4" /> Save product</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}