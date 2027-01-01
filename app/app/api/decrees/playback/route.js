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

    const body = await request.json().catch(() => null);
    const draftId = body?.draftId;
    const variant = body?.variant ?? "mixed";
    if (!["mixed", "original"].includes(variant)) {
      return reply({ error: "Invalid recording variant." }, 400);
    }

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
        .select("id, created_by, audio_path, original_audio_path, status")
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

    const path = variant === "original"
      ? draft?.status === "draft" ? draft.original_audio_path : null
      : draft?.audio_path;

    if (!path) {
      return reply({
        error: variant === "original"
          ? "No original voice is available for this editable draft."
          : "Saved recording not found.",
      }, 404);
    }

    const parts = typeof path === "string" ? path.split("/") : [];
    if (
      parts.length !== 2 || parts[0] !== userId ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(wav|webm|mp3|m4a|ogg|aac)$/i.test(parts[1])
    ) {
      return reply(
        { error: "Recording access denied." },
        403
      );
    }

    const { data, error } = await supabase.storage
      .from("decree-drafts")
      .createSignedUrl(path, 600);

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
      ...(variant === "original" ? { path } : {}),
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
export async function GET(request) {
  try {
    const decreeId = new URL(request.url)
      .searchParams.get("decreeId");

    if (
      !decreeId ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(decreeId)
    ) {
      return reply({ error: "Invalid decree ID." }, 400);
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    const { data: decree, error: decreeError } =
      await supabase
        .from("weekly_decrees")
        .select("id")
        .eq("id", decreeId)
        .eq(
          "audio_url",
          `/api/decrees/playback?decreeId=${decreeId}`
        )
        .lte("release_date", new Date().toISOString())
        .maybeSingle();

    if (decreeError) {
      return reply({ error: "Playback unavailable." }, 500);
    }

    if (!decree) {
      return reply({ error: "Decree not available." }, 404);
    }

    const { data: draft, error: draftError } =
      await supabase
        .from("weekly_decree_drafts")
        .select("created_by, audio_path")
        .eq("published_decree_id", decreeId)
        .maybeSingle();

    if (draftError) {
      return reply({ error: "Playback unavailable." }, 500);
    }

    if (
      !draft?.audio_path ||
      !draft.created_by ||
      !draft.audio_path.startsWith(`${draft.created_by}/`) ||
      draft.audio_path.includes("..")
    ) {
      return reply({ error: "Recording unavailable." }, 404);
    }

    const { data, error } = await supabase.storage
      .from("decree-drafts")
      .createSignedUrl(draft.audio_path, 600);

    if (error || !data?.signedUrl) {
      return reply({ error: "Playback unavailable." }, 500);
    }

    return NextResponse.redirect(data.signedUrl, {
      status: 307,
      headers: {
        "Cache-Control": "no-store",
      },
    });

  } catch (error) {
    console.error("Scheduled decree playback:", error);

    return reply({ error: "Playback unavailable." }, 500);
  }
}
