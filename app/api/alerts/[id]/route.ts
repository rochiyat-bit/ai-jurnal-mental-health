import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { Alert } from "@/lib/db/models";

// PATCH - Acknowledge alert
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const alert = await Alert.findOne({
      where: {
        id: parseInt(params.id),
        userId: parseInt(session.user.id),
      },
    });

    if (!alert) {
      return NextResponse.json({ error: "Alert not found" }, { status: 404 });
    }

    await alert.update({
      isAcknowledged: true,
      acknowledgedAt: new Date(),
    });

    return NextResponse.json({
      alert,
      message: "Alert acknowledged successfully",
    });
  } catch (error) {
    console.error("Error acknowledging alert:", error);
    return NextResponse.json(
      { error: "Failed to acknowledge alert" },
      { status: 500 }
    );
  }
}
