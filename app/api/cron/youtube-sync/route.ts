
import { NextRequest, NextResponse } from "next/server";
import { syncCoursesFromPlaylists } from "@/db/youtube-sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return NextResponse.json(
      { success: false, message: "CRON_SECRET is not configured" },
      { status: 500 }
    );
  }

  const authHeader = req.headers.get("authorization");

  if (authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    console.log("Vercel Cron: Starting YouTube synchronization...");

    const result = await syncCoursesFromPlaylists();

    return NextResponse.json({
      success: true,
      message: "YouTube synchronization completed",
      coursesAdded: result.coursesAdded,
      lessonsAdded: result.lessonsAdded,
    });
  } catch (error) {
    console.error("YouTube Cron synchronization failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "YouTube synchronization failed",
      },
      { status: 500 }
    );
  }
}
