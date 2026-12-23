import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function createSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

function isValidDecreeId(id) {
  return (
    typeof id === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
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

function databaseError(error) {
  console.error("Favorites database error:", error?.code);

  return respond(
    {
      error: "Unable to process saved decrees. Please try again.",
    },
    500
  );
}

export async function GET(request) {
  const { userId } = await auth();

  if (!userId) {
    return respond({ saved: false });
  }

  const { searchParams } = new URL(request.url);
  const decreeId = searchParams.get("decree_id");

  if (!isValidDecreeId(decreeId)) {
    return respond({ error: "Invalid decree." }, 400);
  }

  const supabase = createSupabase();

  const { data, error } = await supabase
    .from("favorite_decrees")
    .select("id")
    .eq("user_id", userId)
    .eq("decree_id", decreeId)
    .maybeSingle();

  if (error) {
    return databaseError(error);
  }

  return respond({ saved: !!data });
}

export async function POST(request) {
  const { userId } = await auth();

  if (!userId) {
    return respond(
      { error: "Please sign in first." },
      401
    );
  }

  const body = await request.json().catch(() => null);
  const decreeId = body?.decree_id;

  if (!isValidDecreeId(decreeId)) {
    return respond({ error: "Invalid decree." }, 400);
  }

  const supabase = createSupabase();

  const { data: existing, error: existingError } =
    await supabase
      .from("favorite_decrees")
      .select("id")
      .eq("user_id", userId)
      .eq("decree_id", decreeId)
      .maybeSingle();

  if (existingError) {
    return databaseError(existingError);
  }

  if (existing) {
    const { error } = await supabase
      .from("favorite_decrees")
      .delete()
      .eq("user_id", userId)
      .eq("decree_id", decreeId);

    if (error) {
      return databaseError(error);
    }

    return respond({
      success: true,
      saved: false,
      message: "Removed from saved decrees",
    });
  }

  const { data: decree, error: decreeError } =
    await supabase
      .from("weekly_decrees")
      .select("id")
      .eq("id", decreeId)
      .lte("release_date", new Date().toISOString())
      .maybeSingle();

  if (decreeError) {
    return databaseError(decreeError);
  }

  if (!decree) {
    return respond(
      { error: "This decree is not available to save." },
      404
    );
  }

  const { error } = await supabase
    .from("favorite_decrees")
    .insert({
      user_id: userId,
      decree_id: decreeId,
    });

  if (error && error.code !== "23505") {
    return databaseError(error);
  }

  return respond({
    success: true,
    saved: true,
    message: "Saved ❤️",
  });
}

export async function DELETE(request) {
  const { userId } = await auth();

  if (!userId) {
    return respond(
      { error: "Please sign in first." },
      401
    );
  }

  const { searchParams } = new URL(request.url);
  const decreeId = searchParams.get("decree_id");

  if (!isValidDecreeId(decreeId)) {
    return respond({ error: "Invalid decree." }, 400);
  }

  const supabase = createSupabase();

  const { error } = await supabase
    .from("favorite_decrees")
    .delete()
    .eq("user_id", userId)
    .eq("decree_id", decreeId);

  if (error) {
    return databaseError(error);
  }

  return respond({
    success: true,
    saved: false,
    message: "Removed from saved decrees",
  });
}
