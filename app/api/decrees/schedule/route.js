import { auth, currentUser } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
    const draftId = body?.draftId;

    if (
      typeof draftId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(draftId)
    ) {
      return NextResponse.json(
        { error: "Invalid draft ID." },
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

    const { data, error } = await supabase.rpc(
      "schedule_weekly_decree",
      {
        p_draft_id: draftId,
        p_user_id: userId,
      }
    );

    if (error) {
      console.error("Schedule decree:", error);

      return NextResponse.json(
        {
          error: error.code === "P0001"
            ? error.message
            : "Unable to schedule decree."
        },
        { status: error.code === "P0001" ? 400 : 500 }
      );
    }

    return NextResponse.json({
      success: true,
      decreeId: data,
      message: "Your decree has been scheduled successfully.",
    });

  } catch (error) {
    console.error("Decree scheduling:", error);

    return NextResponse.json(
      { error: "Unable to schedule decree." },
      { status: 500 }
    );
  }
}
