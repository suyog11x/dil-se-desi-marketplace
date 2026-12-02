import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CategoryTile,
  EmptyState,
  ProductCard,
  SectionHeading,
  VendorCard,
} from "@/components/marketplace-components";
import { useMarketplace } from "@/components/marketplace-provider";
import { marketCategories, vendors } from "@/lib/marketplace-data";

const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  availability: z.enum(["all", "available", "sold-out"]).optional(),
  sort: z.enum(["popular", "price-low", "price-high", "distance"]).optional(),
});

export const Route = createFileRoute("/vendors/")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Discover local vendors and products | DIL SE DESI" },
      { name: "description", content: "Search nearby food stalls, makers, handloom studios and the things they make." },
      { property: "og:title", content: "Discover local vendors and products | DIL SE DESI" },
      { property: "og:description", content: "Find neighborhood-made food, crafts and everyday favorites." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DiscoverPage,
});

function DiscoverPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/vendors/" });
  const { inventory } = useMarketplace();
  const [query, setQuery] = useState(search.q ?? "");
  const availability = search.availability ?? "all";
  const sort = search.sort ?? "popular";

  const products = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = inventory.filter((product) => {
      const vendor = vendors.find((item) => item.id === product.vendorId);
      const matchesText = !needle || [product.name, product.description, vendor?.name, vendor?.location]
        .some((value) => value?.toLowerCase().includes(needle));
      const matchesCategory = !search.category || product.category === search.category;
      const matchesAvailability = availability === "all" || (availability === "available" ? product.inStock : !product.inStock);
      return matchesText && matchesCategory && matchesAvailability;
    });
    return filtered.sort((first, second) => {
      if (sort === "price-low") return first.price - second.price;
      if (sort === "price-high") return second.price - first.price;
      if (sort === "distance") {
        const firstDistance = vendors.find((vendor) => vendor.id === first.vendorId)?.distance ?? 100;
        const secondDistance = vendors.find((vendor) => vendor.id === second.vendorId)?.distance ?? 100;
        return firstDistance - secondDistance;
      }
      return second.popularity - first.popularity;
    });
  }, [availability, inventory, query, search.category, sort]);

  const visibleVendors = useMemo(() => {
    const ids = new Set(products.map((product) => product.vendorId));
    const needle = query.trim().toLowerCase();
    return vendors.filter((vendor) => {
      const hasMatchingProducts = ids.has(vendor.id);
      const matchesVendor = !needle || [vendor.name, vendor.description, vendor.location, vendor.category]
        .some((value) => value.toLowerCase().includes(needle));
      return hasMatchingProducts && matchesVendor;
    }).sort((first, second) => {
      if (sort === "distance") return first.distance - second.distance;
      if (sort === "price-low" || sort === "price-high") {
        const firstPrice = Math.min(...products.filter((item) => item.vendorId === first.id).map((item) => item.price));
        const secondPrice = Math.min(...products.filter((item) => item.vendorId === second.id).map((item) => item.price));
        return sort === "price-low" ? firstPrice - secondPrice : secondPrice - firstPrice;
      }
      return second.rating - first.rating;
    });
  }, [products, query, sort]);

  const updateSearch = (next: Partial<typeof search>) => {
    navigate({ search: (previous) => ({ ...previous, ...next }) });
  };

  return (
    <main className="mx-auto min-h-[65vh] max-w-7xl px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
      <div className="mb-9 border-b border-border pb-8 sm:mb-12 sm:pb-10">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-terracotta">A neighbourhood marketplace</p>
        <h1 className="font-display text-4xl text-foreground sm:text-5xl">Find your next local favourite.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">From a hot dosa to a handwoven runner, everything here comes from someone nearby.</p>
        <form className="mt-6 flex max-w-3xl gap-2" onSubmit={(event) => { event.preventDefault(); updateSearch({ q: query || undefined }); }}>
          <label className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search vendors, dishes, crafts..." className="h-12 border-border bg-card pl-10" />
          </label>
          <Button type="submit" size="lg">Search</Button>
        </form>
      </div>

      <section aria-label="Categories" className="mb-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl text-foreground">Browse by mood</h2>
          {search.category ? <Button variant="ghost" size="sm" onClick={() => updateSearch({ category: undefined })}>Clear category <X className="size-3.5" /></Button> : null}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
          {marketCategories.map((category) => (
            <CategoryTile
              key={category.id}
              categoryId={category.id}
              compact
              onSelect={() => updateSearch({ category: search.category === category.id ? undefined : category.id })}
            />
          ))}
        </div>
      </section>

      <div className="mb-8 flex flex-col gap-4 border-y border-border py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="inline-flex items-center gap-2 text-sm text-muted-foreground"><SlidersHorizontal className="size-4 text-forest" /> {products.length} finds · {visibleVendors.length} vendors</p>
        <div className="flex flex-wrap gap-2">
          <Select value={availability} onValueChange={(value) => updateSearch({ availability: value === "available" || value === "sold-out" ? value : "all" })}>
            <SelectTrigger className="w-40 bg-card"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All availability</SelectItem>
              <SelectItem value="available">In stock</SelectItem>
              <SelectItem value="sold-out">Sold out</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(value) => updateSearch({ sort: value === "price-low" || value === "price-high" || value === "distance" ? value : "popular" })}>
            <SelectTrigger className="w-44 bg-card"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="popular">Most loved</SelectItem>
              <SelectItem value="price-low">Price: low to high</SelectItem>
              <SelectItem value="price-high">Price: high to low</SelectItem>
              <SelectItem value="distance">Nearest first</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {visibleVendors.length > 0 ? (
        <section className="mb-12">
          <SectionHeading eyebrow="People behind the good stuff" title="Local vendors" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleVendors.map((vendor) => (
              <VendorCard key={vendor.id} vendor={vendor} onOpen={() => navigate({ to: "/vendors/$vendorId", params: { vendorId: vendor.id } })} />
            ))}
          </div>
        </section>
      ) : null}

      {products.length > 0 ? (
        <section>
          <SectionHeading eyebrow="Ready for pickup" title="Things made nearby" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </section>
      ) : (
        <EmptyState title="No local finds just yet." text="Try a different search or clear a filter to see what your neighbours are making." action={<Button variant="outline" onClick={() => { setQuery(""); navigate({ search: {} }); }}>Clear search & filters</Button>} />
      )}
    </main>
  );
}