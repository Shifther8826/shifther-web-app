import { auth, currentUser } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Please sign in." },
        { status: 401 }
      );
    }

    const user = await currentUser();

    if (
      !user ||
      user.id !== userId ||
      user.publicMetadata?.role !== "admin"
    ) {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const title = String(body?.title || "").trim();
    const scripture = String(body?.scripture || "").trim();
    const decreeText = String(body?.decree_text || "").trim();
    const audioUrl = String(body?.audio_url || "").trim();
    const imageUrl = String(body?.image_url || "").trim();
    const releaseDate = body?.release_date;

    if (
      !title ||
      !scripture ||
      !decreeText ||
      !audioUrl ||
      !releaseDate
    ) {
      return NextResponse.json(
        {
          error: "Please complete all required fields.",
        },
        { status: 400 }
      );
    }

    const scheduledDate = new Date(releaseDate);

    if (Number.isNaN(scheduledDate.getTime())) {
      return NextResponse.json(
        { error: "Invalid release date." },
        { status: 400 }
      );
    }

    function isValidMediaUrl(value) {
      try {
        return new URL(value).protocol === "https:";
      } catch {
        return false;
      }
    }

    if (
      !isValidMediaUrl(audioUrl) ||
      (imageUrl && !isValidMediaUrl(imageUrl))
    ) {
      return NextResponse.json(
        { error: "Please provide valid HTTPS media URLs." },
        { status: 400 }
      );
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

    const { error } = await supabase
      .from("weekly_decrees")
      .insert([
        {
          title: title,
          scripture: scripture,
          decree_text: decreeText,
          audio_url: audioUrl,
          image_url: imageUrl || null,
          release_date: scheduledDate.toISOString(),
        },
      ]);

    if (error) {
      console.error("Decree save error:", error);

      return NextResponse.json(
        { error: "Unable to save the decree." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Weekly decree saved successfully.",
    });

  } catch (error) {
    console.error("Weekly Decree API:", error);

    return NextResponse.json(
      { error: "Unable to process the request." },
      { status: 500 }
    );
  }
}
