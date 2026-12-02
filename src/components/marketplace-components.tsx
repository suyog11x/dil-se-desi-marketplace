import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Clock3,
  Leaf,
  Palette,
  Shirt,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Utensils,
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
import { Textarea } from "@/components/ui/textarea";
import { useMarketplace } from "@/components/marketplace-provider";
import {
  categoryName,
  formatRupees,
  marketCategories,
  vendorFor,
  type MarketCategoryId,
  type Product,
  type Vendor,
} from "@/lib/marketplace-data";
import { getCartLineUnitPrice } from "@/lib/marketplace-state";

const categoryIcon = {
  "street-food": Utensils,
  homemade: Leaf,
  handloom: Shirt,
  crafts: Palette,
  produce: Leaf,
  essentials: ShoppingBag,
} satisfies Record<MarketCategoryId, typeof Utensils>;

export function SectionHeading({
  eyebrow,
  title,
  text,
  action,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow ? <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-terracotta">{eyebrow}</p> : null}
        <h2 className="font-display text-3xl leading-tight text-foreground sm:text-4xl">{title}</h2>
        {text ? <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">{text}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function CategoryTile({
  categoryId,
  onSelect,
  compact = false,
}: {
  categoryId: MarketCategoryId;
  onSelect: () => void;
  compact?: boolean;
}) {
  const category = marketCategories.find((item) => item.id === categoryId);
  const Icon = categoryIcon[categoryId];
  if (!category) return null;

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onSelect}
      className={`group flex h-auto w-full flex-col items-start justify-between border border-border bg-card text-left transition duration-200 hover:-translate-y-0.5 hover:border-forest/40 hover:bg-card ${compact ? "min-h-24 p-3" : "min-h-36 p-4 sm:min-h-40 sm:p-5"}`}
    >
      <span className="grid size-10 place-items-center rounded-full bg-ivory text-forest transition-colors group-hover:bg-forest group-hover:text-primary-foreground">
        <Icon className="size-[18px]" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-sm font-bold leading-snug text-foreground">{category.name}</span>
        {!compact ? <span className="mt-1 block text-xs text-muted-foreground">{category.note}</span> : null}
      </span>
    </Button>
  );
}

export function VendorCard({ vendor, onOpen }: { vendor: Vendor; onOpen: () => void }) {
  return (
    <article className="group overflow-hidden border border-border bg-card transition duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-soft)]">
      <button type="button" className="block w-full cursor-pointer text-left" onClick={onOpen} aria-label={`Visit ${vendor.name}`}>
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <img
            src={vendor.image}
            alt={`${vendor.name} in ${vendor.location}`}
            className="size-full object-cover transition duration-500 group-hover:scale-[1.035]"
            loading="lazy"
          />
          <span className={`absolute left-3 top-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold ${vendor.open ? "bg-card text-forest" : "bg-foreground text-background"}`}>
            <span className={`size-1.5 rounded-full ${vendor.open ? "bg-forest" : "bg-muted-foreground"}`} />
            {vendor.open ? "Open now" : "Opens tomorrow"}
          </span>
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 bg-card/95 px-2 py-1 text-xs font-bold text-foreground">
            <Star className="size-3 fill-mustard text-mustard" /> {vendor.rating.toFixed(1)}
          </span>
        </div>
        <div className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-terracotta">{vendor.category}</p>
              <h3 className="mt-1 truncate font-display text-xl text-foreground sm:text-2xl">{vendor.name}</h3>
            </div>
            <ArrowUpRight className="mt-2 size-4 shrink-0 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest" />
          </div>
          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">{vendor.description}</p>
          <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
            <span className="truncate">{vendor.location}</span>
            <span className="ml-3 shrink-0">{vendor.distance.toFixed(1)} km</span>
          </div>
        </div>
      </button>
    </article>
  );
}

export function ProductCard({ product, vendorLabel = true }: { product: Product; vendorLabel?: boolean }) {
  const [customizing, setCustomizing] = useState(false);
  const vendor = vendorFor(product.vendorId);
  return (
    <article className="group flex h-full flex-col overflow-hidden border border-border bg-card transition duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-soft)]">
      <button
        type="button"
        className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-muted text-left"
        onClick={() => setCustomizing(true)}
        aria-label={`Customize ${product.name}`}
      >
        <img
          src={product.image}
          alt={product.name}
          className="size-full object-cover transition duration-500 group-hover:scale-[1.04]"
          loading="lazy"
        />
        <span className={`absolute left-3 top-3 px-2.5 py-1 text-[11px] font-bold ${product.inStock ? "bg-card text-forest" : "bg-foreground text-background"}`}>
          {product.inStock ? `${product.stockCount} available` : "Sold out"}
        </span>
        <span className="absolute bottom-3 right-3 grid size-10 place-items-center bg-card text-forest shadow-sm transition group-hover:bg-forest group-hover:text-primary-foreground">
          <ArrowUpRight className="size-4" />
        </span>
      </button>
      <div className="flex flex-1 flex-col p-4">
        {vendorLabel && vendor ? <p className="mb-1 truncate text-[11px] font-bold uppercase tracking-[0.1em] text-terracotta">{vendor.name}</p> : null}
        <h3 className="font-display text-lg leading-snug text-foreground">{product.name}</h3>
        <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-muted-foreground">{product.description}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <div>
            <span className="text-base font-bold text-foreground">{formatRupees(product.price)}</span>
            {product.unit ? <span className="ml-1 text-[11px] text-muted-foreground">{product.unit}</span> : null}
          </div>
          <Button size="sm" variant="outline" disabled={!product.inStock} onClick={() => setCustomizing(true)}>
            {product.inStock ? "Quick add" : "Sold out"}
          </Button>
        </div>
      </div>
      <ProductCustomizer product={product} open={customizing} onOpenChange={setCustomizing} />
    </article>
  );
}

function ProductCustomizer({
  product,
  open,
  onOpenChange,
}: {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { addToCart, inventory } = useMarketplace();
  const currentProduct = inventory.find((item) => item.id === product.id) ?? product;
  const initialSelections = useMemo(
    () => Object.fromEntries(product.options.map((group) => [group.label, group.options[0]?.name ?? ""])),
    [product],
  );
  const [selections, setSelections] = useState<Record<string, string>>(initialSelections);
  const [instructions, setInstructions] = useState("");
  useEffect(() => {
    if (open) {
      setSelections(initialSelections);
      setInstructions("");
    }
  }, [initialSelections, open]);

  const price = getCartLineUnitPrice(currentProduct, selections);
  const canAdd = currentProduct.inStock && currentProduct.stockCount > 0;
  const add = () => {
    const result = addToCart(currentProduct, selections, instructions);
    if (result === "added") {
      toast.success(`${currentProduct.name} added to your bag`);
      onOpenChange(false);
    } else if (result === "limit") {
      toast.error("That is all the stock this maker has today.");
    } else {
      toast.error("This item has just sold out.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto border-border bg-card p-0 sm:max-w-xl">
        <div className="grid sm:grid-cols-[0.9fr_1.1fr]">
          <div className="relative min-h-52 bg-muted sm:min-h-full">
            <img src={product.image} alt={product.name} className="absolute inset-0 size-full object-cover" />
          </div>
          <div className="p-5 sm:p-7">
            <DialogHeader className="text-left">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-terracotta">{vendorFor(product.vendorId)?.name}</p>
              <DialogTitle className="font-display text-2xl text-foreground">{product.name}</DialogTitle>
              <DialogDescription className="leading-5">{product.description}</DialogDescription>
            </DialogHeader>
            <div className="mt-5 space-y-4">
              {product.options.map((group) => (
                <fieldset key={group.label}>
                  <legend className="mb-2 text-xs font-bold text-foreground">{group.label}</legend>
                  <div className="flex flex-wrap gap-2">
                    {group.options.map((option) => {
                      const selected = selections[group.label] === option.name;
                      return (
                        <Button
                          key={option.name}
                          type="button"
                          size="sm"
                          variant={selected ? "default" : "outline"}
                          aria-pressed={selected}
                          onClick={() => setSelections((previous) => ({ ...previous, [group.label]: option.name }))}
                        >
                          {option.name}{option.priceDelta !== 0 ? ` · ${option.priceDelta > 0 ? "+" : "−"}${formatRupees(Math.abs(option.priceDelta))}` : ""}
                        </Button>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
              {product.category === "street-food" || product.category === "homemade" ? (
                <label className="block text-xs font-bold text-foreground">
                  Special instructions
                  <Textarea
                    value={instructions}
                    onChange={(event) => setInstructions(event.target.value)}
                    maxLength={140}
                    placeholder="Anything the cook should know?"
                    className="mt-2 min-h-20 resize-y bg-background text-sm font-normal"
                  />
                </label>
              ) : null}
              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="font-display text-2xl text-foreground">{formatRupees(price)}</span>
                <Button onClick={add} disabled={!canAdd}>
                  <ShoppingBag className="size-4" /> Add to bag
                </Button>
              </div>
              {!canAdd ? <p className="text-xs font-semibold text-terracotta">This item is currently sold out.</p> : null}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center border border-dashed border-border px-6 py-10 text-center">
      <span className="mb-4 grid size-12 place-items-center rounded-full bg-ivory text-forest"><Sparkles className="size-5" /></span>
      <h3 className="font-display text-2xl text-foreground">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{text}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function VendorMeta({ vendor }: { vendor: Vendor }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5"><Star className="size-3.5 fill-mustard text-mustard" /> <b className="text-foreground">{vendor.rating.toFixed(1)}</b> ({vendor.reviews})</span>
      <span className="inline-flex items-center gap-1.5"><Store className="size-3.5" /> {vendor.distance.toFixed(1)} km away</span>
      <span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5" /> {vendor.hours}</span>
    </div>
  );
}

export { categoryName };