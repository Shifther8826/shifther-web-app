import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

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

// LOAD SAVED SCRIPTURES
export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return respond({ error: "Please sign in first." }, 401);
    }

    const supabase = getSupabase();

    const { data, error } = await supabase
      .from("saved_scriptures")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      return respond({
        error: "Unable to load saved scriptures.",
      }, 500);
    }

    return respond({ data: data || [] });
  } catch {
    return respond({ error: "Unable to load scriptures." }, 500);
  }
}

// SAVE OR UPDATE SCRIPTURE
export async function POST(request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return respond({ error: "Please sign in first." }, 401);
    }

    const body = await request.json().catch(() => null);

    if (
      !body ||
      typeof body.verse_reference !== "string" ||
      typeof body.verse_text !== "string" ||
      !body.verse_reference.trim() ||
      !body.verse_text.trim() ||
      body.verse_reference.length > 200 ||
      body.verse_text.length > 20000 ||
      (body.topic != null &&
        (typeof body.topic !== "string" ||
          body.topic.length > 200)) ||
      (body.reflection_prompt != null &&
        (typeof body.reflection_prompt !== "string" ||
          body.reflection_prompt.length > 5000))
    ) {
      return respond({
        error: "Invalid scripture information.",
      }, 400);
    }

    const supabase = getSupabase();

    const { error } = await supabase
      .from("saved_scriptures")
      .upsert(
        {
          user_id: userId,
          verse_reference: body.verse_reference.trim(),
          verse_text: body.verse_text.trim(),
          topic: body.topic || null,
          reflection_prompt: body.reflection_prompt || null,
        },
        {
          onConflict: "user_id,verse_reference",
        }
      );

    if (error) {
      return respond({
        error: "This scripture could not be saved.",
      }, 500);
    }

    return respond({
      success: true,
      message: "Scripture saved.",
    });
  } catch {
    return respond({ error: "Unable to save scripture." }, 500);
  }
}

// REMOVE SAVED SCRIPTURE
export async function DELETE(request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return respond({ error: "Please sign in first." }, 401);
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (
      !id ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    ) {
      return respond({
        error: "Invalid scripture ID.",
      }, 400);
    }

    const supabase = getSupabase();

    const { data, error } = await supabase
      .from("saved_scriptures")
      .delete()
      .eq("id", id)
      .eq("user_id", userId)
      .select("id");

    if (error) {
      return respond({
        error: "This scripture could not be removed.",
      }, 500);
    }

    if (!data?.length) {
      return respond({
        error: "Scripture not found.",
      }, 404);
    }

    return respond({
      success: true,
      message: "Scripture removed.",
    });
  } catch {
    return respond({ error: "Unable to remove scripture." }, 500);
  }
}
