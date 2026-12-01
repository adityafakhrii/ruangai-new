import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const rawSlug = String(formData.get("slug") ?? "event");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File poster tidak ditemukan." },
        { status: 400 },
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "File harus berupa gambar." },
        { status: 400 },
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Ukuran file maksimal 2 MB setelah kompresi." },
        { status: 400 },
      );
    }

    const safeSlug =
      rawSlug
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "-")
        .replace(/-+/g, "-")
        .slice(0, 48) || "event";
    const fileName = `${safeSlug}-${Date.now()}.webp`;
    const buffer = Buffer.from(await file.arrayBuffer());

    if (!isSupabaseConfigured()) {
      try {
        const targetDir = path.join(
          process.cwd(),
          "public",
          "uploads",
          "events",
        );
        await mkdir(targetDir, { recursive: true });
        await writeFile(path.join(targetDir, fileName), buffer);
        return NextResponse.json({ url: `/uploads/events/${fileName}` });
      } catch {
        const mime = file.type || "image/webp";
        const dataUrl = `data:${mime};base64,${buffer.toString("base64")}`;
        return NextResponse.json({ url: dataUrl });
      }
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: "Sesi admin tidak valid." },
        { status: 401 },
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (!profile || !["admin", "super_admin"].includes(profile.role)) {
      return NextResponse.json(
        { error: "Akses ditolak." },
        { status: 403 },
      );
    }

    const storagePath = `posters/${fileName}`;
    const { error: uploadError } = await supabase.storage
      .from("event-assets")
      .upload(storagePath, buffer, {
        contentType: "image/webp",
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: uploadError.message },
        { status: 500 },
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from("event-assets")
      .getPublicUrl(storagePath);

    return NextResponse.json({ url: publicUrlData.publicUrl });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengunggah poster event." },
      { status: 500 },
    );
  }
}
