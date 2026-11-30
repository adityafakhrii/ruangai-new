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

export interface OrderRecord {
  id: string;
  invoice_number: string;
  user_id: string;
  event_id: string;
  tier_id: string;
  unit_price: number;
  discount_amount: number;
  total_amount: number;
  voucher_code: string | null;
  payment_provider: string;
  payment_method: string | null;
  provider_reference: string | null;
  status: OrderStatus;
  expires_at: string;
  paid_at: string | null;
  created_at: string;
}

export interface RegistrationRecord {
  id: string;
  ticket_code: string;
  user_id: string;
  event_id: string;
  tier_id: string;
  order_id: string;
  status: RegistrationStatus;
  checked_in_at: string | null;
  created_at: string;
}

export interface CheckoutOrderView {
  order: OrderRecord;
  event: EventRecord;
  tier: EventTier;
  registrationId: string | null;
  isDemoMode: boolean;
}
