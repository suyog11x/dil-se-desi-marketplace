import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowDownRight, ArrowRight, HeartHandshake, MapPin, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  CategoryTile,
  SectionHeading,
  VendorCard,
  ProductCard,
} from "@/components/marketplace-components";
import { useMarketplace } from "@/components/marketplace-provider";
import { marketCategories, vendors } from "@/lib/marketplace-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DIL SE DESI — Your neighbourhood has a lot to offer" },
      { name: "description", content: "Discover the food, craft and small businesses tucked into your Bengaluru neighbourhood." },
      { property: "og:title", content: "DIL SE DESI — Your neighbourhood has a lot to offer" },
      { property: "og:description", content: "Local food, thoughtful craft and stories worth bringing home." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
  const { inventory, location } = useMarketplace();
  const featuredVendors = vendors.slice(0, 3);
  const trending = inventory.filter((product) => product.inStock).sort((a, b) => b.popularity - a.popularity).slice(0, 4);

  return (
    <main>
      <section className="relative isolate flex min-h-[510px] items-center overflow-hidden bg-forest text-primary-foreground sm:min-h-[590px]">
        <img
          src="/images/market-hero.jpg"
          alt="A local dosa maker preparing breakfast at her neighborhood stall"
          className="absolute inset-0 -z-20 size-full object-cover object-center"
          fetchPriority="high"
        />
        <div className="absolute inset-0 -z-10 bg-forest/75" />
        <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 lg:px-12">
          <div className="max-w-3xl">
            <p className="mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary-foreground/80">
              <MapPin className="size-3.5" /> {location} <span className="size-1 rounded-full bg-mustard" /> Made close to home
            </p>
            <h1 className="max-w-3xl font-display text-5xl leading-[1.05] text-primary-foreground sm:text-6xl lg:text-7xl">
              Your neighbourhood has a lot to offer.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-primary-foreground/85 sm:text-lg">
              Find a favourite breakfast, a thoughtful handloom, or the jar of pickle you grew up with — all made just around the corner.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" variant="hero">
                <Link to="/vendors"><Sparkles className="size-4" /> Explore local finds</Link>
              </Button>
              <Button asChild size="lg" variant="hero-outline">
                <Link to="/vendor/dashboard"><HeartHandshake className="size-4" /> Become a vendor</Link>
              </Button>
            </div>
            <div className="mt-12 flex items-center gap-3 text-xs text-primary-foreground/70">
              <span className="flex -space-x-2">
                <span className="grid size-8 place-items-center rounded-full border-2 border-forest bg-mustard text-[10px] font-bold text-foreground">B</span>
                <span className="grid size-8 place-items-center rounded-full border-2 border-forest bg-terracotta text-[10px] font-bold text-primary-foreground">N</span>
                <span className="grid size-8 place-items-center rounded-full border-2 border-forest bg-card text-[10px] font-bold text-forest">K</span>
              </span>
              <span>Small makers. Big neighbourhood love.</span>
              <ArrowDownRight className="ml-1 size-4 text-mustard" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <SectionHeading eyebrow="Find your kind of local" title="A little bit of everything, nearby." text="Good things are closer than you think." />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {marketCategories.map((category) => (
            <CategoryTile
              key={category.id}
              categoryId={category.id}
              onSelect={() => navigate({ to: "/vendors", search: { category: category.id } })}
            />
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
          <SectionHeading
            eyebrow="The good neighbours"
            title="Meet the makers down your street."
            text="A few of the independent shops, kitchens and workshops making this place feel like home."
            action={<Button asChild variant="outline"><Link to="/vendors">All local vendors <ArrowRight className="size-4" /></Link></Button>}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredVendors.map((vendor) => (
              <VendorCard
                key={vendor.id}
                vendor={vendor}
                onOpen={() => navigate({ to: "/vendors/$vendorId", params: { vendorId: vendor.id } })}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <SectionHeading
          eyebrow="Neighbourhood favourites"
          title="The little things everyone loves."
          text="Freshly made, small-batch and ready for your next pickup."
          action={<Button asChild variant="link"><Link to="/vendors">Browse everything <ArrowRight className="size-4" /></Link></Button>}
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {trending.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      <section className="bg-ivory">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1fr_0.95fr] lg:gap-16 lg:px-12">
          <div className="relative overflow-hidden">
            <img src="/images/handloom-studio.jpg" alt="A weaver working at a handloom in her studio" className="aspect-[4/3] w-full object-cover" loading="lazy" />
            <span className="absolute bottom-4 left-4 bg-card px-3 py-2 text-xs font-bold text-forest">Kittur Handloom Studio · Malleshwaram</span>
          </div>
          <div className="py-2">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-terracotta">A story in every stitch</p>
            <h2 className="font-display text-4xl leading-tight text-foreground sm:text-5xl">Made by hand. Kept close to heart.</h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-muted-foreground">
              Behind every familiar flavour and every careful weave is a person building something of their own. Meet them, learn their story, and bring a piece of it home.
            </p>
            <Button asChild variant="outline" className="mt-7">
              <Link to="/vendors/$vendorId" params={{ vendorId: "kittur-handloom-studio" }}>Meet the makers <ArrowRight className="size-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="bg-forest text-primary-foreground">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 py-12 sm:px-8 sm:py-14 lg:flex-row lg:items-center lg:justify-between lg:px-12">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-mustard">Your craft belongs here</p>
            <h2 className="font-display text-3xl leading-tight sm:text-4xl">Bring your neighbourhood closer to what you make.</h2>
            <p className="mt-3 text-sm leading-6 text-primary-foreground/75">Set up a storefront, share what is in stock, and welcome your next regular.</p>
          </div>
          <Button asChild size="lg" variant="hero">
            <Link to="/vendor/dashboard">Open vendor mode <ArrowRight className="size-4" /></Link>
          </Button>
        </div>
      </section>
    </main>
  );
}