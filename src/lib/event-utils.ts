import type { EventRecord } from "@/types/database";

export function getLowestTierPrice(event: EventRecord): number {
  if (!event.tiers || event.tiers.length === 0) {
    return 0;
  }
  return Math.min(...event.tiers.map((tier) => tier.price));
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
