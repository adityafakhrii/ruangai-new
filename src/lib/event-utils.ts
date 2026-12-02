import type { EventRecord, EventTier } from "@/types/database";

export function getTierDiscountPercent(
  price: number,
  originalPrice?: number | null,
): number | null {
  if (!originalPrice || originalPrice <= price || originalPrice <= 0) {
    return null;
  }
  const pct = Math.round(((originalPrice - price) / originalPrice) * 100);
  return pct > 0 ? pct : null;
}

export function getLowestTier(event: EventRecord): EventTier | null {
  if (!event.tiers || event.tiers.length === 0) {
    return null;
  }
  return event.tiers.reduce((lowest, tier) =>
    tier.price < lowest.price ? tier : lowest,
  );
}

export function getLowestTierPrice(event: EventRecord): number {
  return getLowestTier(event)?.price ?? 0;
}

export function getLowestTierPricing(event: EventRecord): {
  price: number;
  originalPrice: number | null;
  discountPercent: number | null;
} {
  const tier = getLowestTier(event);
  if (!tier) {
    return { price: 0, originalPrice: null, discountPercent: null };
  }
  const originalPrice =
    tier.original_price && tier.original_price > tier.price
      ? tier.original_price
      : null;
  return {
    price: tier.price,
    originalPrice,
    discountPercent: getTierDiscountPercent(tier.price, originalPrice),
  };
}

export function getTotalRemainingSeats(event: EventRecord): number {
  if (!event.tiers || event.tiers.length === 0) {
    return 0;
  }
  return event.tiers.reduce(
    (sum, tier) => sum + Math.max(0, tier.quota - tier.seats_reserved),
    0,
  );
}

export function getEventBannerUrl(
  event: Pick<EventRecord, "banner_url" | "format" | "category">,
): string {
  if (event.banner_url && event.banner_url.trim().length > 0) {
    return event.banner_url;
  }
  if (event.format === "offline") {
    return "/images/events/poster-workshop-offline.jpg";
  }
  if (event.category === "ai_update" || event.category === "bootcamp") {
    return "/images/events/poster-ai-update.jpg";
  }
  return "/images/events/poster-webinar-ai.jpg";
}
