import { auth, currentUser } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";

const MAX_SIZE = 25 * 1024 * 1024;

const audioTypes = {
  "audio/webm": "webm",
  "audio/mp4": "m4a",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/ogg": "ogg",
  "audio/aac": "aac",
  "audio/x-m4a": "m4a",
};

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

    const mimeType = String(body?.mimeType || "")
      .split(";")[0]
      .trim()
      .toLowerCase();

    const size = body?.size;

    if (!Object.hasOwn(audioTypes, mimeType)) {
      return NextResponse.json(
        { error: "Unsupported audio format." },
        { status: 400 }
      );
    }

    if (
      !Number.isSafeInteger(size) ||
      size <= 0 ||
      size > MAX_SIZE
    ) {
      return NextResponse.json(
        { error: "Audio must be between 1 byte and 25 MB." },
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

    const extension = audioTypes[mimeType];

    const path =
      `${userId}/${randomUUID()}.${extension}`;

    const { data, error } = await supabase.storage
      .from("decree-drafts")
      .createSignedUploadUrl(path, {
        upsert: false,
      });

    if (error) {
      console.error("Upload authorization:", error);

      return NextResponse.json(
        { error: "Unable to authorize audio upload." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        bucket: "decree-drafts",
        path: data.path,
        token: data.token,
        contentType: mimeType,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );

  } catch (error) {
    console.error("Decree upload API:", error);

    return NextResponse.json(
      { error: "Unable to prepare audio upload." },
      { status: 500 }
    );
  }
}
