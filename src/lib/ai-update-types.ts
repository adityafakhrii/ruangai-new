export const DEFAULT_AI_UPDATE_YOUTUBE_URL =
  "https://www.youtube.com/@codepolitan";

export type AiUpdateStatus = "published" | "completed" | "archived";

export interface AiUpdateRecord {
  id: string;
  slug: string;
  title: string;
  description: string;
  banner_url: string | null;
  start_at: string;
  end_at: string;
  youtube_url: string;
  status: AiUpdateStatus;
  base_registered_count: number;
  created_at: string;
}

export interface AiUpdateRegistrationRecord {
  id: string;
  ai_update_id: string;
  user_id: string;
  participant_name: string;
  participant_email: string;
  participant_whatsapp: string;
  registered_at: string;
}

export interface AiUpdateWithStats extends AiUpdateRecord {
  registeredCount: number;
  registrants: AiUpdateRegistrationRecord[];
}
