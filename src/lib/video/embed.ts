import type { VideoProvider } from "@/types/database";

export interface NormalizedVideoEmbed {
  provider: VideoProvider;
  rawUrl: string;
  embedUrl: string;
}

/**
 * Normalizes admin-pasted video URLs into safe, allowlisted iframe embed URLs.
 * Supported providers: YouTube, Bunny Stream, Vimeo.
 */
export function normalizeVideoEmbedUrl(input: string): NormalizedVideoEmbed {
  const trimmed = input.trim();
  let parsed: URL;

  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("Tautan video tidak valid. Masukkan URL lengkap berawalan https://.");
  }

  if (parsed.protocol !== "https:") {
    throw new Error("Tautan video harus menggunakan protokol https://.");
  }

  const host = parsed.hostname.toLowerCase();

  // YouTube (youtube.com/watch?v=..., youtu.be/..., youtube.com/live/..., youtube-nocookie.com/embed/...)
  if (
    host === "www.youtube.com" ||
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "youtu.be" ||
    host === "www.youtube-nocookie.com"
  ) {
    let videoId: string | null = null;
    if (host === "youtu.be") {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (parsed.pathname === "/watch") {
      videoId = parsed.searchParams.get("v");
    } else if (
      parsed.pathname.startsWith("/embed/") ||
      parsed.pathname.startsWith("/live/")
    ) {
      videoId = parsed.pathname.split("/").filter(Boolean)[1] ?? null;
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      throw new Error("ID video YouTube tidak ditemukan pada tautan tersebut.");
    }

    return {
      provider: "youtube",
      rawUrl: trimmed,
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
    };
  }

  // Bunny Stream (iframe.mediadelivery.net/play/{libraryId}/{videoId} or /embed/{libraryId}/{videoId})
  if (host === "iframe.mediadelivery.net") {
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (
      segments.length >= 3 &&
      (segments[0] === "play" || segments[0] === "embed")
    ) {
      const libraryId = segments[1];
      const videoId = segments[2];
      if (/^\d+$/.test(libraryId) && /^[a-zA-Z0-9-]+$/.test(videoId)) {
        return {
          provider: "bunny",
          rawUrl: trimmed,
          embedUrl: `https://iframe.mediadelivery.net/embed/${libraryId}/${videoId}`,
        };
      }
    }
    throw new Error(
      "Format tautan Bunny Stream tidak valid. Gunakan link play atau embed dari mediadelivery.net.",
    );
  }

  // Vimeo (vimeo.com/{id} or player.vimeo.com/video/{id})
  if (host === "vimeo.com" || host === "www.vimeo.com" || host === "player.vimeo.com") {
    const segments = parsed.pathname.split("/").filter(Boolean);
    const idSegment = host === "player.vimeo.com" ? segments[1] : segments[0];
    if (idSegment && /^\d+$/.test(idSegment)) {
      return {
        provider: "vimeo",
        rawUrl: trimmed,
        embedUrl: `https://player.vimeo.com/video/${idSegment}`,
      };
    }
    throw new Error("ID video Vimeo tidak ditemukan pada tautan tersebut.");
  }

  throw new Error(
    "Domain video belum didukung. Gunakan tautan YouTube, Bunny Stream, atau Vimeo.",
  );
}
