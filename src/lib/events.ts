import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { SAMPLE_EVENTS } from "@/lib/sample-events";
import {
  applyAutoCompletedStatus,
  readDemoAdminEvents,
  readDemoDeletedEventIds,
} from "@/lib/admin";
import type { EventRecord } from "@/types/database";

const EVENT_PUBLIC_SELECT = `
  id, slug, title, subtitle, description, category, format, status,
  banner_url, start_at, end_at, registration_closes_at, learning_points,
  speaker_name, speaker_role, speaker_avatar_url, meeting_platform,
  venue_name, venue_city, venue_address, maps_url, completed_at,
  tiers:event_tiers (
    id, event_id, name, price, quota, seats_reserved, benefits,
    includes_materials, includes_recording, sort_order
  )
`;

function sortEventTiers(event: EventRecord): EventRecord {
  const normalized = applyAutoCompletedStatus(event);
  return {
    ...normalized,
    learning_points: Array.isArray(normalized.learning_points)
      ? normalized.learning_points
      : [],
    tiers: Array.isArray(normalized.tiers)
      ? [...normalized.tiers].sort((a, b) => a.sort_order - b.sort_order)
      : [],
  };
}

async function getMergedDemoEvents(): Promise<EventRecord[]> {
  const [custom, deletedIds] = await Promise.all([
    readDemoAdminEvents(),
    readDemoDeletedEventIds(),
  ]);
  const deletedSet = new Set(deletedIds);
  const byId = new Map<string, EventRecord>();
  for (const ev of SAMPLE_EVENTS) {
    if (deletedSet.has(ev.id)) continue;
    byId.set(ev.id, ev);
  }
  for (const ev of custom) {
    if (deletedSet.has(ev.id)) continue;
    byId.set(ev.id, ev);
  }
  const nowMs = Date.now();
  return Array.from(byId.values())
    .map(sortEventTiers)
    .filter(
      (e) =>
        (e.status === "published" || e.status === "completed") &&
        e.category !== "ai_update",
    )
    .sort((a, b) => {
      const aTime = new Date(a.start_at).getTime();
      const bTime = new Date(b.start_at).getTime();
      const aUpcoming = aTime >= nowMs && a.status === "published";
      const bUpcoming = bTime >= nowMs && b.status === "published";
      if (aUpcoming && !bUpcoming) return -1;
      if (!aUpcoming && bUpcoming) return 1;
      if (aUpcoming && bUpcoming) return aTime - bTime;
      return bTime - aTime;
    });
}

export async function getPublishedEvents(): Promise<{
  events: EventRecord[];
  source: "supabase" | "sample";
}> {
  if (!isSupabaseConfigured()) {
    return { events: await getMergedDemoEvents(), source: "sample" };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("events")
      .select(EVENT_PUBLIC_SELECT)
      .in("status", ["published", "completed"])
      .order("start_at", { ascending: true });

    if (error || !data || data.length === 0) {
      const sorted = [...SAMPLE_EVENTS]
        .filter((e) => e.category !== "ai_update")
        .sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime())
        .map(sortEventTiers);
      return { events: sorted, source: "sample" };
    }

    return {
      events: (data as unknown as EventRecord[])
        .map(sortEventTiers)
        .filter((e) => e.category !== "ai_update"),
      source: "supabase",
    };
  } catch {
    const sorted = [...SAMPLE_EVENTS]
      .filter((e) => e.category !== "ai_update")
      .sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime())
      .map(sortEventTiers);
    return { events: sorted, source: "sample" };
  }
}

export async function getEventBySlug(slug: string): Promise<EventRecord | null> {
  if (!isSupabaseConfigured()) {
    const merged = await getMergedDemoEvents();
    const match = merged.find((item) => item.slug === slug);
    return match ? sortEventTiers(match) : null;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("events")
      .select(EVENT_PUBLIC_SELECT)
      .eq("slug", slug)
      .in("status", ["published", "completed"])
      .single();

    if (error || !data) {
      const fallback = SAMPLE_EVENTS.find((item) => item.slug === slug);
      return fallback ? sortEventTiers(fallback) : null;
    }

    return sortEventTiers(data as unknown as EventRecord);
  } catch {
    const fallback = SAMPLE_EVENTS.find((item) => item.slug === slug);
    return fallback ? sortEventTiers(fallback) : null;
  }
}

export { getLowestTierPrice, getTotalRemainingSeats } from "@/lib/event-utils";
