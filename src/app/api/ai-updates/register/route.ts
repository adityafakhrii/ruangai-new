import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAuthStatus } from "@/lib/auth-status";
import { getParticipantProfile } from "@/lib/participant";
import {
  getAllAiUpdates,
  recordParticipantAiUpdateRegistration,
} from "@/lib/ai-updates";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  const [auth, participant, allUpdates] = await Promise.all([
    getAuthStatus(),
    getParticipantProfile(),
    getAllAiUpdates(),
  ]);

  const item = id ? allUpdates.find((u) => u.id === id) ?? null : null;

  return NextResponse.json({
    signedIn: auth.isSignedIn,
    onboardingCompleted: auth.isSignedIn
      ? Boolean(participant.profile.onboarding_completed)
      : false,
    profile: auth.isSignedIn ? participant.profile : null,
    item,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { aiUpdateId?: string };
    const aiUpdateId = body.aiUpdateId?.trim();
    if (!aiUpdateId) {
      return NextResponse.json(
        { error: "ID AI Update tidak valid." },
        { status: 400 },
      );
    }

    const result = await recordParticipantAiUpdateRegistration(aiUpdateId);
    if (result.status === "registered") {
      revalidatePath("/dashboard");
      revalidatePath("/admin");
      revalidatePath("/admin/ai-updates");
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Permintaan tidak valid." },
      { status: 400 },
    );
  }
}
