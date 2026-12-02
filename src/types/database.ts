export type UserRole = "participant" | "admin" | "super_admin";

export type EventCategory = "webinar" | "bootcamp" | "ai_update" | "workshop";
export type EventFormat = "online" | "offline";
export type EventStatus = "draft" | "published" | "completed" | "archived";
export type OrderStatus = "pending" | "paid" | "failed" | "expired" | "refunded";
export type RegistrationStatus = "confirmed" | "pending_access" | "cancelled";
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
  original_price?: number | null;
  quota: number;
  seats_reserved: number;
  benefits: string[];
  includes_materials: boolean;
  includes_recording: boolean;
  is_popular?: boolean;
  sort_order: number;
}

export interface EventPromptItem {
  id: string;
  title: string;
  prompt: string;
  notes?: string;
}

export interface MentorRecord {
  id: string;
  slug: string;
  name: string;
  role: string;
  organization: string;
  avatar_url: string | null;
  bio: string;
  expertise: string[];
  experience: string;
  linkedin_url: string | null;
  instagram_url: string | null;
  website_url: string | null;
  created_at: string;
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
  mentor_id?: string | null;
  mentor_ids?: string[];
  speaker_name: string | null;
  speaker_role: string | null;
  speaker_avatar_url: string | null;
  audience_guide?: string | null;
  preparation_guide?: string | null;
  meeting_platform: string | null;
  venue_name: string | null;
  venue_city: string | null;
  venue_address: string | null;
  maps_url: string | null;
  completed_at: string | null;
  prompts?: EventPromptItem[];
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
  access_code_used?: string | null;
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

export interface EventMaterialRecord {
  id: string;
  event_id: string;
  title: string;
  description: string | null;
  storage_path: string;
  file_size_bytes: number | null;
  sort_order: number;
}

export interface EventRecordingRecord {
  id: string;
  event_id: string;
  title: string;
  provider: VideoProvider;
  raw_url: string;
  embed_url: string;
  duration_label: string | null;
  sort_order: number;
}

export interface CertificateRecord {
  id: string;
  certificate_code: string;
  registration_id: string;
  user_id: string;
  event_id: string;
  recipient_name: string;
  issued_at: string;
}

export interface EventFeedbackRecord {
  registration_id: string;
  rating: number;
  takeaway: string;
  requested_topic?: string;
  improvement?: string;
  submitted_at: string;
}

export interface EventRoomData {
  registration: RegistrationRecord;
  event: EventRecord & {
    meeting_url?: string | null;
    meeting_passcode?: string | null;
    certificate_signer_name?: string;
    certificate_signer_role?: string;
  };
  tier: EventTier;
  order: OrderRecord | null;
  materials: EventMaterialRecord[];
  recordings: EventRecordingRecord[];
  certificate: CertificateRecord | null;
  feedback: EventFeedbackRecord | null;
  recipientName: string;
  participantEmail?: string;
  participantWhatsapp?: string;
  externalPaymentUrl?: string;
  certificateNameLocked?: boolean;
  isDemoMode: boolean;
}
