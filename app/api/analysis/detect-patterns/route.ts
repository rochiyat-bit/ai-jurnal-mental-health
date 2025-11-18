import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { detectPatterns, createAlertsFromPatterns } from "@/lib/analysis/patternDetector";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const patterns = await detectPatterns(parseInt(session.user.id));
    await createAlertsFromPatterns(parseInt(session.user.id), patterns);

    return NextResponse.json({
      patterns,
      message: "Pattern detection completed",
    });
  } catch (error) {
    console.error("Error detecting patterns:", error);
    return NextResponse.json(
      { error: "Failed to detect patterns" },
      { status: 500 }
    );
  }
}
