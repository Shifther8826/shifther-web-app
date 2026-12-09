import { auth, currentUser } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function reply(data, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return reply(
        { error: "Please sign in." },
        401
      );
    }

    const user = await currentUser();

    if (
      !user ||
      user.id !== userId ||
      user.publicMetadata?.role !== "admin"
    ) {
      return reply(
        { error: "Administrator access required." },
        403
      );
    }

    const body = await request.json();
    const draftId = body?.draftId;

    if (
      typeof draftId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(draftId)
    ) {
      return reply(
        { error: "A valid draft ID is required." },
        400
      );
    }

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const serviceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      return reply(
        { error: "Playback configuration unavailable." },
        500
      );
    }

    const supabase = createClient(
      supabaseUrl,
      serviceKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    const { data: draft, error: draftError } =
      await supabase
        .from("weekly_decree_drafts")
        .select("id, created_by, audio_path")
        .eq("id", draftId)
        .eq("created_by", userId)
        .maybeSingle();

    if (draftError) {
      console.error("Playback lookup:", draftError);

      return reply(
        { error: "Unable to retrieve the recording." },
        500
      );
    }

    if (!draft || !draft.audio_path) {
      return reply(
        { error: "Saved recording not found." },
        404
      );
    }

    if (
      !draft.audio_path.startsWith(`${userId}/`) ||
      draft.audio_path.includes("..")
    ) {
      return reply(
        { error: "Recording access denied." },
        403
      );
    }

    const { data, error } = await supabase.storage
      .from("decree-drafts")
      .createSignedUrl(draft.audio_path, 600);

    if (error || !data?.signedUrl) {
      console.error("Playback signing:", error);

      return reply(
        { error: "Unable to prepare recording playback." },
        500
      );
    }

    return reply({
      success: true,
      audioUrl: data.signedUrl,
      expiresIn: 600,
    });

  } catch (error) {
    console.error("Decree playback:", error);

    return reply(
      { error: "Unable to load saved recording." },
      500
    );
  }
}
