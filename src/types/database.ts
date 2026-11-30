export type UserRole = "participant" | "admin" | "super_admin";

export type EventCategory = "webinar" | "bootcamp" | "ai_update" | "workshop";
export type EventFormat = "online" | "offline";
export type EventStatus = "draft" | "published" | "completed" | "archived";
export type OrderStatus = "pending" | "paid" | "failed" | "expired" | "refunded";
export type RegistrationStatus = "confirmed" | "cancelled";
export type VideoProvider = "youtube" | "bunny" | "vimeo";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  certificate_name: string;
  avatar_url: string | null;
  whatsapp_number: string | null;
  occupation: string | null;
  organization: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface EventTier {
  id: string;
  event_id: string;
  name: string;
  price: number;
  quota: number;
  seats_reserved: number;
  benefits: string[];
  includes_materials: boolean;
  includes_recording: boolean;
  sort_order: number;
}

export interface EventRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  category: EventCategory;
  format: EventFormat;
  status: EventStatus;
  banner_url: string | null;
  start_at: string;
  end_at: string;
  registration_closes_at: string | null;
  learning_points: string[];
  speaker_name: string | null;
  speaker_role: string | null;
  speaker_avatar_url: string | null;
  meeting_platform: string | null;
  venue_name: string | null;
  venue_city: string | null;
  venue_address: string | null;
  maps_url: string | null;
  completed_at: string | null;
  tiers?: EventTier[];
}
