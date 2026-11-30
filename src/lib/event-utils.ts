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
