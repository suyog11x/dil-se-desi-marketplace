import { useMemo, useState } from "react";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Clock3, MapPin, Search, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductCard, SectionHeading, VendorMeta } from "@/components/marketplace-components";
import { useMarketplace } from "@/components/marketplace-provider";
import { categoryName, marketCategories, vendorFor } from "@/lib/marketplace-data";

export const Route = createFileRoute("/vendors/$vendorId")({
  head: () => ({
    meta: [
      { title: "Local vendor storefront | DIL SE DESI" },
      { name: "description", content: "Explore a local maker's products, pickup availability and story." },
      { property: "og:title", content: "Local vendor storefront | DIL SE DESI" },
      { property: "og:description", content: "Shop a nearby independent vendor and book a convenient pickup." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VendorStorefront,
});

function VendorStorefront() {
  const { vendorId } = Route.useParams();
  const vendor = vendorFor(vendorId);
  const navigate = useNavigate();
  const { inventory } = useMarketplace();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  if (!vendor) throw notFound();

  const vendorProducts = inventory.filter((product) => product.vendorId === vendor.id);
  const productCategories = marketCategories.filter((category) => vendorProducts.some((product) => product.category === category.id));
  const filteredProducts = useMemo(() => vendorProducts.filter((product) => {
    const matchesText = !query || `${product.name} ${product.description}`.toLowerCase().includes(query.toLowerCase());
    return matchesText && (activeCategory === "all" || product.category === activeCategory);
  }), [activeCategory, query, vendorProducts]);

  return (
    <main>
      <section className="relative min-h-[380px] overflow-hidden bg-forest sm:min-h-[450px]">
        <img src={vendor.image} alt={`${vendor.name} storefront`} className="absolute inset-0 size-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 bg-forest/70" />
        <div className="relative mx-auto flex min-h-[380px] max-w-7xl flex-col justify-end px-5 pb-9 pt-20 text-primary-foreground sm:min-h-[450px] sm:px-8 sm:pb-12 lg:px-12">
          <Button asChild variant="hero-outline" size="sm" className="mb-auto mt-2 w-fit">
            <Link to="/vendors"><ArrowLeft className="size-4" /> All vendors</Link>
          </Button>
          <div className="max-w-3xl">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="bg-mustard px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-foreground">{vendor.category}</span>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold ${vendor.open ? "bg-card text-forest" : "bg-foreground text-background"}`}>
                <span className={`size-1.5 rounded-full ${vendor.open ? "bg-forest" : "bg-muted-foreground"}`} /> {vendor.open ? "Open now" : "Closed for today"}
              </span>
            </div>
            <h1 className="font-display text-4xl leading-tight sm:text-6xl">{vendor.name}</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-primary-foreground/85 sm:text-base">{vendor.description}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-primary-foreground/80">
              <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />{vendor.location}</span>
              <span className="inline-flex items-center gap-1.5"><Star className="size-3.5 fill-mustard text-mustard" /><b className="text-primary-foreground">{vendor.rating.toFixed(1)}</b> · {vendor.reviews} neighbour reviews</span>
              <span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5" />{vendor.hours}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
        <div className="mb-10 flex flex-col gap-6 border-b border-border pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-terracotta">{vendor.established}</p>
            <h2 className="font-display text-3xl text-foreground sm:text-4xl">Made here, for your table.</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Choose what you love, tell us how you like it, and pick it up straight from the people who made it.</p>
          </div>
          <VendorMeta vendor={vendor} />
        </div>

        <SectionHeading
          eyebrow="Made nearby"
          title="The storefront"
          text={`${vendorProducts.length} finds from ${vendor.name}`}
          action={<label className="relative block w-full sm:w-64"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search this shop" className="pl-9" /></label>}
        />
        <div className="mb-6 flex flex-wrap gap-2">
          <Button variant={activeCategory === "all" ? "default" : "outline"} size="sm" onClick={() => setActiveCategory("all")}>All finds</Button>
          {productCategories.map((category) => (
            <Button key={category.id} variant={activeCategory === category.id ? "default" : "outline"} size="sm" onClick={() => setActiveCategory(category.id)}>{categoryName(category.id)}</Button>
          ))}
        </div>
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {filteredProducts.map((product) => <ProductCard key={product.id} product={product} vendorLabel={false} />)}
          </div>
        ) : (
          <div className="border border-dashed border-border px-6 py-12 text-center">
            <h3 className="font-display text-2xl text-foreground">No finds in this selection.</h3>
            <p className="mt-2 text-sm text-muted-foreground">Try another word or browse all of this shop.</p>
            <Button className="mt-4" variant="outline" onClick={() => { setQuery(""); setActiveCategory("all"); }}>Show all products</Button>
          </div>
        )}
      </section>

      <section className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.13em] text-terracotta">A good place to start</p>
            <h2 className="mt-1 font-display text-2xl text-foreground">Keep exploring your neighbourhood.</h2>
          </div>
          <Button variant="outline" onClick={() => navigate({ to: "/vendors" })}>More local finds <ArrowRight className="size-4" /></Button>
        </div>
      </section>
    </main>
  );
}