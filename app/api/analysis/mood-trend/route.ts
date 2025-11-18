import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getComprehensiveAnalysis } from "@/lib/analysis/moodAnalyzer";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const analysis = await getComprehensiveAnalysis(parseInt(session.user.id));

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error("Error getting mood analysis:", error);
    return NextResponse.json(
      { error: "Failed to analyze mood data" },
      { status: 500 }
    );
  }
}
