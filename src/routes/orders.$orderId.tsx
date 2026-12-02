import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, Check, Clock3, MapPin, PackageCheck, Store } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/marketplace-components";
import { useMarketplace } from "@/components/marketplace-provider";
import { formatRupees } from "@/lib/marketplace-data";

const orderSteps = ["New", "Accepted", "Preparing", "Ready for Pickup", "Completed"] as const;

export const Route = createFileRoute("/orders/$orderId")({
  head: () => ({
    meta: [
      { title: "Track your neighborhood order | DIL SE DESI" },
      { name: "description", content: "Follow your local pickup order from the maker to ready for pickup." },
      { property: "og:title", content: "Track your neighborhood order | DIL SE DESI" },
      { property: "og:description", content: "See your order status, pickup time and maker details." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrderTrackingPage,
});

function OrderTrackingPage() {
  const { orderId } = Route.useParams();
  const { orders, hydrated } = useMarketplace();
  if (!hydrated) {
    return <main className="mx-auto min-h-[65vh] max-w-7xl px-5 py-12 sm:px-8 lg:px-12"><div className="h-10 w-64 animate-pulse bg-muted" /><div className="mt-8 h-80 animate-pulse bg-muted" /></main>;
  }
  const order = orders.find((item) => item.id === orderId);
  if (!order) {
    return (
      <main className="mx-auto min-h-[65vh] max-w-7xl px-5 py-12 sm:px-8 lg:px-12">
        <EmptyState title="We couldn’t find that pickup." text="This order may have been cleared from this browser. You can still explore local vendors and place a new order." action={<Button asChild><Link to="/vendors">Find a local vendor</Link></Button>} />
      </main>
    );
  }
  const currentStep = orderSteps.indexOf(order.status);
  const pickupDate = new Date(`${order.pickupDate}T12:00:00`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  return (
    <main className="mx-auto min-h-[70vh] max-w-7xl px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
      <div className="mb-8 flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Your order is in good hands</p>
          <h1 className="font-display text-4xl text-foreground sm:text-5xl">Pickup booked.</h1>
          <p className="mt-2 text-sm text-muted-foreground">Order <span className="font-bold text-foreground">{order.id}</span></p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 bg-ivory px-3 py-2 text-sm font-bold text-forest"><Clock3 className="size-4" /> {order.status}</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:gap-12">
        <section>
          <div className="mb-8 border border-border bg-card p-5 sm:p-7">
            <h2 className="font-display text-2xl text-foreground">Order progress</h2>
            <div className="mt-6 grid grid-cols-5 gap-2">
              {orderSteps.map((step, index) => {
                const complete = index <= currentStep;
                return (
                  <div key={step} className="min-w-0 text-center">
                    <span className={`mx-auto grid size-8 place-items-center rounded-full border ${complete ? "border-forest bg-forest text-primary-foreground" : "border-border bg-background text-muted-foreground"}`}>
                      {index < currentStep ? <Check className="size-4" /> : <span className="text-xs font-bold">{index + 1}</span>}
                    </span>
                    <span className={`mt-2 block text-[10px] leading-4 sm:text-xs ${complete ? "font-bold text-foreground" : "text-muted-foreground"}`}>{step}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 flex items-start gap-3 border-t border-border pt-5">
              <span className="grid size-10 shrink-0 place-items-center bg-ivory text-forest"><PackageCheck className="size-5" /></span>
              <div>
                <p className="font-semibold text-foreground">{order.status === "Ready for Pickup" ? "Your order is ready." : order.status === "Completed" ? "Picked up. Thank you for shopping local." : `${order.vendorName} is getting your order ready.`}</p>
                <p className="mt-1 text-sm text-muted-foreground">We’ll keep this page up to date as the maker moves your order along.</p>
              </div>
            </div>
          </div>

          <div className="border border-border bg-card p-5 sm:p-7">
            <h2 className="font-display text-2xl text-foreground">In your order</h2>
            <div className="mt-5 divide-y divide-border">
              {order.lines.map((line) => (
                <div key={line.id} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                  <img src={line.image} alt="" className="size-16 shrink-0 object-cover sm:size-20" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground">{line.name} <span className="text-muted-foreground">× {line.quantity}</span></p>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{Object.entries(line.selections).map(([label, choice]) => `${label}: ${choice}`).join(" · ")}</p>
                    {line.specialInstructions ? <p className="mt-1 text-xs text-muted-foreground">Note: {line.specialInstructions}</p> : null}
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-foreground">{formatRupees(line.unitPrice * line.quantity)}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <aside className="h-fit border border-border bg-ivory p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-terracotta">Pickup details</p>
          <h2 className="mt-2 font-display text-2xl text-foreground">{order.vendorName}</h2>
          <div className="mt-5 space-y-4 border-y border-foreground/10 py-5 text-sm">
            <p className="flex items-start gap-2.5"><CalendarIcon /><span>{pickupDate}<br /><b className="text-foreground">{order.pickupSlot}</b></span></p>
            <p className="flex items-start gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-forest" /><span>Pickup directly from the vendor storefront.</span></p>
            <p className="flex items-start gap-2.5"><Store className="mt-0.5 size-4 shrink-0 text-forest" /><span>Ask for <b className="text-foreground">{order.customerName}</b></span></p>
          </div>
          <div className="flex justify-between py-4 text-base font-bold text-foreground"><span>Total</span><span>{formatRupees(order.total)}</span></div>
          <Button asChild variant="outline" className="w-full"><Link to="/vendors/$vendorId" params={{ vendorId: order.vendorId }}>Visit this vendor <ArrowRight className="size-4" /></Link></Button>
        </aside>
      </div>
    </main>
  );
}

function CalendarIcon() {
  return <Clock3 className="mt-0.5 size-4 shrink-0 text-forest" />;
}