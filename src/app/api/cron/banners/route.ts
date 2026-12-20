import { NextRequest, NextResponse } from "next/server";
import { bannerModule } from "@/features/content/banner.module";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;

  if (
    !secret ||
    request.headers.get("authorization") !== `Bearer ${secret}`
  ) {
    return NextResponse.json(
      { success: false, message: "دسترسی غیرمجاز است." },
      { status: 401 },
    );
  }

  const updated = await bannerModule.syncScheduledStatuses();

  return NextResponse.json({
    success: true,
    updated,
    checkedAt: new Date().toISOString(),
  });
}
