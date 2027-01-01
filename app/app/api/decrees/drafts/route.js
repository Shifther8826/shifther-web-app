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

async function getAdmin() {
  const { userId } = await auth();

  if (!userId) {
    return {
      error: reply({ error: "Please sign in." }, 401),
    };
  }

  const user = await currentUser();

  if (
    !user ||
    user.id !== userId ||
    user.publicMetadata?.role !== "admin"
  ) {
    return {
      error: reply(
        { error: "Administrator access required." },
        403
      ),
    };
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

  return { userId, supabase };
}

function validId(value) {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  );
}

function validDate(value) {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}

function validVolume(value) {
  return (
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 100
  );
}

async function verifyPrivateRecording(path, userId, supabase) {
  if (typeof path !== "string") return "Invalid recording path.";
  const parts = path.split("/");
  if (
    parts.length !== 2 || parts[0] !== userId ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(wav|webm|mp3|m4a|ogg|aac)$/i.test(parts[1])
  ) {
    return "Invalid private recording path.";
  }
  const { data, error } = await supabase.storage
    .from("decree-drafts")
    .list(userId, { search: parts[1], limit: 100 });
  if (error || !data?.some((file) => file.name === parts[1])) {
    return "The private recording could not be verified.";
  }
  return null;
}

async function prepareDraft(body, userId, supabase) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid draft information." };
  }

  const title = String(body.title || "").trim();
  const scripture = String(body.scripture || "").trim();
  const decreeText = String(body.decree_text || "").trim();

  const themeMonth = body.theme_month || null;
  const audioPath = body.audio_path ?? null;
  const originalAudioPath = body.original_audio_path ?? null;
  let imageUrl = body.image_url || null;
  const includeWorship = body.include_worship ?? true;
  const voiceVolume = body.voice_volume ?? 100;
  const worshipVolume = body.worship_volume ?? 15;

  if (!title || title.length > 250) {
    return { error: "Enter a valid decree title." };
  }

  if (scripture.length > 500 || decreeText.length > 30000) {
    return { error: "The decree information is too long." };
  }

  if (
    typeof includeWorship !== "boolean" ||
    !validVolume(voiceVolume) ||
    !validVolume(worshipVolume)
  ) {
    return { error: "Invalid worship volume settings." };
  }

  if (
    themeMonth &&
    (!validDate(themeMonth) || !themeMonth.endsWith("-01"))
  ) {
    return { error: "Invalid theme month." };
  }
if (themeMonth && !imageUrl) {
  const [year, month] = themeMonth.split("-").map(Number);

  const { data: theme, error: themeError } = await supabase
    .from("monthly_themes")
    .select("image_url")
    .eq("year", year)
    .eq("month", month)
    .eq("is_published", true)
    .maybeSingle();

  if (themeError) {
    return { error: "Unable to retrieve monthly theme image." };
  }

  imageUrl = theme?.image_url || null;
}
  let releaseDate = null;

  if (body.release_date) {
    const parsedDate = new Date(body.release_date);

    if (!Number.isFinite(parsedDate.getTime())) {
      return { error: "Invalid release date." };
    }

    releaseDate = parsedDate.toISOString();
  }

  if (originalAudioPath !== null && audioPath === null) {
    return { error: "An original voice requires a saved final recording." };
  }
  for (const path of new Set([audioPath, originalAudioPath])) {
    if (path === null) continue;
    const error = await verifyPrivateRecording(path, userId, supabase);
    if (error) return { error };
  }

  if (imageUrl) {
    try {
      const parsedUrl = new URL(imageUrl);
      const projectUrl = new URL(
        process.env.NEXT_PUBLIC_SUPABASE_URL
      );

      if (
        parsedUrl.protocol !== "https:" ||
        parsedUrl.origin !== projectUrl.origin ||
        !(
          parsedUrl.pathname.startsWith(
            "/storage/v1/object/public/monthly-themes/"
          ) ||
          parsedUrl.pathname.startsWith(
            "/storage/v1/object/public/decree-images/"
          )
        )
      ) {
        return { error: "Invalid decree image URL." };
      }
    } catch {
      return { error: "Invalid decree image URL." };
    }
  }

  return {
    draft: {
      title,
      scripture,
      decree_text: decreeText,
      theme_month: themeMonth,
      audio_path: audioPath,
      original_audio_path: originalAudioPath,
      image_url: imageUrl,
      include_worship: includeWorship,
      voice_volume: voiceVolume,
      worship_volume: worshipVolume,
      release_date: releaseDate,
      updated_at: new Date().toISOString(),
    },
  };
}

export async function GET() {
  try {
    const admin = await getAdmin();

    if (admin.error) return admin.error;

    const { userId, supabase } = admin;

    const { data, error } = await supabase
      .from("weekly_decree_drafts")
      .select("*")
      .eq("created_by", userId)
      .order("release_date", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Retrieve drafts:", error);

      return reply(
        { error: "Unable to retrieve decree drafts." },
        500
      );
    }

    return reply({
      success: true,
      drafts: data || [],
    });

  } catch (error) {
    console.error("Draft GET:", error);

    return reply(
      { error: "Unable to load drafts." },
      500
    );
  }
}

export async function POST(request) {
  try {
    const admin = await getAdmin();

    if (admin.error) return admin.error;

    const { userId, supabase } = admin;

    const body = await request.json().catch(() => null);

    const prepared = await prepareDraft(
      body,
      userId,
      supabase
    );

    if (prepared.error) {
      return reply({ error: prepared.error }, 400);
    }

    const { data, error } = await supabase
      .from("weekly_decree_drafts")
      .insert({
        ...prepared.draft,
        created_by: userId,
        status: "draft",
      })
      .select("*")
      .single();

    if (error) {
      console.error("Create draft:", error);

      return reply(
        { error: "Unable to save decree draft." },
        500
      );
    }

    return reply(
      {
        success: true,
        message: "Decree draft saved successfully.",
        draft: data,
      },
      201
    );

  } catch (error) {
    console.error("Draft POST:", error);

    return reply(
      { error: "Unable to save the draft." },
      500
    );
  }
}

export async function PATCH(request) {
  try {
    const admin = await getAdmin();

    if (admin.error) return admin.error;

    const { userId, supabase } = admin;

    const body = await request.json().catch(() => null);

    if (!validId(body?.id)) {
      return reply(
        { error: "Invalid draft ID." },
        400
      );
    }

    // Only an editable draft belonging to this administrator may be changed.
    const { data: existing, error: lookupError } = await supabase
      .from("weekly_decree_drafts")
      .select("id, audio_path, original_audio_path, updated_at")
      .eq("id", body.id)
      .eq("created_by", userId)
      .eq("status", "draft")
      .maybeSingle();

    if (lookupError) {
      console.error("Draft update lookup:", lookupError);
      return reply({ error: "Unable to retrieve editable draft." }, 500);
    }
    if (!existing) return reply({ error: "Editable draft not found." }, 404);

    // An older client may omit the new field. Retain the source only if
    // it retains the same final audio; never pair an old source with a replacement.
    const originalAudioPath = Object.hasOwn(body, "original_audio_path")
      ? body.original_audio_path
      : (body.audio_path ?? null) === existing.audio_path
        ? existing.original_audio_path
        : null;

    const prepared = await prepareDraft(
      { ...body, original_audio_path: originalAudioPath },
      userId,
      supabase
    );

    if (prepared.error) {
      return reply({ error: prepared.error }, 400);
    }

    let update = supabase
      .from("weekly_decree_drafts")
      .update(prepared.draft)
      .eq("id", body.id)
      .eq("created_by", userId)
      .eq("status", "draft");
    update = existing.updated_at === null
      ? update.is("updated_at", null)
      : update.eq("updated_at", existing.updated_at);
    const { data, error } = await update.select("*").maybeSingle();

    if (error) {
      console.error("Update draft:", error);

      return reply(
        { error: "Unable to update decree draft." },
        500
      );
    }

    if (!data) {
      return reply(
        { error: "The draft changed or is no longer editable. Reopen it before updating." },
        409
      );
    }

    return reply({
      success: true,
      message: "Decree draft updated successfully.",
      draft: data,
    });

  } catch (error) {
    console.error("Draft PATCH:", error);

    return reply(
      { error: "Unable to update the draft." },
      500
    );
  }
}
