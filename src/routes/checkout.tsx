import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays, Check, Clock3, MapPin, ShoppingBag } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/marketplace-components";
import { useMarketplace } from "@/components/marketplace-provider";
import { formatRupees, vendorFor } from "@/lib/marketplace-data";
import { calculateCartSubtotal } from "@/lib/marketplace-state";

const checkoutSearch = z.object({ vendorId: z.string().optional() });
const pickupSlots = ["10:00 am", "11:30 am", "1:00 pm", "3:30 pm", "5:00 pm"];

function makePickupDates() {
  return Array.from({ length: 3 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);
    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const label = index === 0
      ? `Today · ${date.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`
      : date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
    return { value, label };
  });
}

export const Route = createFileRoute("/checkout")({
  validateSearch: checkoutSearch,
  head: () => ({
    meta: [
      { title: "Book your pickup | DIL SE DESI" },
      { name: "description", content: "Choose a pickup time and place your neighborhood order." },
      { property: "og:title", content: "Book your pickup | DIL SE DESI" },
      { property: "og:description", content: "Confirm your local order and choose a pickup window." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { vendorId } = Route.useSearch();
  const navigate = useNavigate();
  const { cart, createOrder, hydrated } = useMarketplace();
  const groups = useMemo(() => {
    const ids = [...new Set(cart.map((line) => line.vendorId))];
    return ids.map((id) => ({ vendorId: id, vendor: vendorFor(id), lines: cart.filter((line) => line.vendorId === id) })).filter((group) => group.vendor);
  }, [cart]);
  const group = groups.find((item) => item.vendorId === vendorId) ?? (groups.length === 1 ? groups[0] : undefined);
  const dateOptions = makePickupDates();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pickupDate, setPickupDate] = useState(dateOptions[0]?.value ?? "");
  const [pickupSlot, setPickupSlot] = useState("");
  const [error, setError] = useState("");

  const placeOrder = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (name.trim().length < 2) {
      setError("Add the name your vendor should ask for at pickup.");
      return;
    }
    if (!/^(?:\+?91[\s-]?)?[6-9]\d{9}$/.test(phone.replace(/[()]/g, "").trim())) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!pickupDate || !pickupSlot) {
      setError("Choose a pickup date and an available time.");
      return;
    }
    if (!group?.vendor) return;
    const order = createOrder({
      vendorId: group.vendorId,
      customerName: name.trim(),
      customerPhone: phone.trim(),
      pickupDate,
      pickupSlot,
    });
    if (!order) {
      setError("Your bag changed. Please review it before placing the order.");
      return;
    }
    toast.success("Your pickup is booked.");
    navigate({ to: "/orders/$orderId", params: { orderId: order.id } });
  };

  if (!hydrated) {
    return <main className="mx-auto min-h-[65vh] max-w-7xl px-5 py-12 sm:px-8 lg:px-12"><div className="h-12 w-56 animate-pulse bg-muted" /><div className="mt-8 h-64 animate-pulse bg-muted" /></main>;
  }

  if (cart.length === 0) {
    return <main className="mx-auto min-h-[65vh] max-w-7xl px-5 py-12 sm:px-8 lg:px-12"><EmptyState title="Your bag is ready for a good find." text="Add something made nearby, and we’ll help you book a pickup." action={<Button asChild><Link to="/vendors">Explore local finds</Link></Button>} /></main>;
  }

  if (!group) {
    return (
      <main className="mx-auto min-h-[65vh] max-w-7xl px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Pickup is arranged with each maker</p>
        <h1 className="mb-8 font-display text-4xl text-foreground sm:text-5xl">Choose a shop to check out.</h1>
        <div className="grid gap-4 md:grid-cols-2">
          {groups.map((item) => (
            <section key={item.vendorId} className="border border-border bg-card p-5 sm:p-6">
              <h2 className="font-display text-2xl text-foreground">{item.vendor?.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{item.lines.length} items · {formatRupees(calculateCartSubtotal(item.lines))}</p>
              <Button asChild className="mt-5"><Link to="/checkout" search={{ vendorId: item.vendorId }}>Continue with this shop</Link></Button>
            </section>
          ))}
        </div>
      </main>
    );
  }

  const subtotal = calculateCartSubtotal(group.lines);
  const dateLabel = dateOptions.find((option) => option.value === pickupDate)?.label ?? "Choose a date";

  return (
    <main className="mx-auto min-h-[70vh] max-w-7xl px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
      <Button asChild variant="ghost" className="mb-5 -ml-3"><Link to="/"><ArrowLeft className="size-4" /> Back to the market</Link></Button>
      <div className="mb-9 border-b border-border pb-7">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-terracotta">One good thing, on its way</p>
        <h1 className="font-display text-4xl text-foreground sm:text-5xl">Book your pickup.</h1>
        <p className="mt-2 text-sm text-muted-foreground">Picking up from <span className="font-semibold text-foreground">{group.vendor?.name}</span></p>
      </div>

      <form onSubmit={placeOrder} className="grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-14">
        <div className="space-y-8">
          <section>
            <h2 className="mb-4 flex items-center gap-2 font-display text-2xl text-foreground"><span className="grid size-7 place-items-center rounded-full bg-forest text-xs font-bold text-primary-foreground">1</span> Your details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold text-foreground"><Label htmlFor="customer-name">Name for pickup</Label><Input id="customer-name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" className="mt-2 bg-card" placeholder="Your name" required /></label>
              <label className="text-sm font-semibold text-foreground"><Label htmlFor="customer-phone">Mobile number</Label><Input id="customer-phone" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" inputMode="tel" className="mt-2 bg-card" placeholder="10-digit mobile number" required /></label>
            </div>
          </section>

          <section>
            <h2 className="mb-4 flex items-center gap-2 font-display text-2xl text-foreground"><span className="grid size-7 place-items-center rounded-full bg-forest text-xs font-bold text-primary-foreground">2</span> Choose a pickup time</h2>
            <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground"><CalendarDays className="size-4 text-forest" /> Select a day</div>
            <div className="flex flex-wrap gap-2">
              {dateOptions.map((option) => (
                <Button key={option.value} type="button" variant={pickupDate === option.value ? "default" : "outline"} aria-pressed={pickupDate === option.value} onClick={() => { setPickupDate(option.value); setPickupSlot(""); }}>{option.label}</Button>
              ))}
            </div>
            <div className="mb-3 mt-6 flex items-center gap-2 text-sm text-muted-foreground"><Clock3 className="size-4 text-forest" /> Available windows · {dateLabel}</div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {pickupSlots.map((slot, index) => {
                const unavailable = index === 2 && pickupDate === dateOptions[0]?.value;
                return (
                  <Button
                    key={slot}
                    type="button"
                    variant={pickupSlot === slot ? "default" : "outline"}
                    disabled={unavailable}
                    aria-pressed={pickupSlot === slot}
                    onClick={() => setPickupSlot(slot)}
                    className="h-auto min-h-11 flex-col gap-0 py-2 text-xs"
                  >
                    <span>{slot}</span>
                    {unavailable ? <span className="text-[10px] font-normal opacity-70">Unavailable</span> : null}
                  </Button>
                );
              })}
            </div>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="size-3.5" /> {group.vendor?.location}</p>
          </section>

          {error ? <p role="alert" className="border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p> : null}
        </div>

        <aside className="h-fit border border-border bg-card p-5 sm:p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl text-foreground">Your order</h2>
          <p className="mt-1 text-sm text-muted-foreground">{group.vendor?.name}</p>
          <div className="mt-5 space-y-4 border-y border-border py-5">
            {group.lines.map((line) => (
              <div key={line.id} className="flex items-start gap-3">
                <img src={line.image} alt="" className="size-14 shrink-0 object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">{line.name} <span className="text-muted-foreground">× {line.quantity}</span></p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{Object.entries(line.selections).map(([label, choice]) => `${label}: ${choice}`).join(" · ")}{line.specialInstructions ? ` · Note: ${line.specialInstructions}` : ""}</p>
                </div>
                <span className="shrink-0 text-sm font-semibold text-foreground">{formatRupees(line.unitPrice * line.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="space-y-3 py-5 text-sm">
            <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span className="font-semibold text-foreground">{formatRupees(subtotal)}</span></div>
            <div className="flex justify-between text-muted-foreground"><span>Pickup</span><span className="font-semibold text-forest">No fee</span></div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-foreground"><span>Total</span><span>{formatRupees(subtotal)}</span></div>
          </div>
          <Button type="submit" size="lg" className="w-full"><Check className="size-4" /> Place pickup order</Button>
          <p className="mt-3 text-center text-[11px] leading-5 text-muted-foreground">You’ll pay the maker directly at pickup.</p>
        </aside>
      </form>
    </main>
  );
}