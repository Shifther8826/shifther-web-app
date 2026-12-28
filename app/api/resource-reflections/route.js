import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const RESOURCE_SLUG = "discipline-purpose";

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );
}

function respond(data, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
    },
  });
}

// LOAD PERSONAL REFLECTIONS
export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return respond(
        { error: "Please sign in first." },
        401
      );
    }

    const supabase = getSupabase();

    const { data, error } = await supabase
      .from("resource_reflections")
      .select("answers")
      .eq("user_id", userId)
      .eq("resource_slug", RESOURCE_SLUG)
      .maybeSingle();

    if (error) {
      return respond(
        { error: "Unable to load your reflection." },
        500
      );
    }

    return respond({
      answers: data?.answers ?? {},
    });
  } catch {
    return respond(
      { error: "Unable to load your reflection." },
      500
    );
  }
}

// SAVE OR UPDATE PERSONAL REFLECTIONS
export async function POST(request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return respond(
        { error: "Please sign in first." },
        401
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return respond(
        { error: "Invalid request." },
        400
      );
    }

    const answers = body?.answers;

    if (
      !answers ||
      typeof answers !== "object" ||
      Array.isArray(answers) ||
      Object.keys(answers).length > 100 ||
      Object.entries(answers).some(
        ([key, value]) =>
          key.length > 500 ||
          typeof value !== "string" ||
          value.length > 10000
      ) ||
      JSON.stringify(answers).length > 100000
    ) {
      return respond(
        { error: "Invalid reflection answers." },
        400
      );
    }

    const supabase = getSupabase();

    const { error } = await supabase
      .from("resource_reflections")
      .upsert(
        {
          user_id: userId,
          resource_slug: RESOURCE_SLUG,
          answers,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id,resource_slug",
        }
      );

    if (error) {
      return respond(
        { error: "Unable to save your reflection." },
        500
      );
    }

    return respond({ success: true });
  } catch {
    return respond(
      { error: "Unable to save your reflection." },
      500
    );
  }
}

// CLEAR PERSONAL REFLECTIONS
export async function DELETE() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return respond(
        { error: "Please sign in first." },
        401
      );
    }

    const supabase = getSupabase();

    const { error } = await supabase
      .from("resource_reflections")
      .upsert(
        {
          user_id: userId,
          resource_slug: RESOURCE_SLUG,
          answers: {},
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id,resource_slug",
        }
      );

    if (error) {
      return respond(
        { error: "Unable to clear your reflection." },
        500
      );
    }

    return respond({ success: true });
  } catch {
    return respond(
      { error: "Unable to clear your reflection." },
      500
    );
  }
}
