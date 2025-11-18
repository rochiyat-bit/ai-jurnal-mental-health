import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { Alert } from "@/lib/db/models";
import { Op } from "sequelize";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status'); // 'active' or 'all'
    const limit = parseInt(searchParams.get('limit') || '10');

    const where: any = {
      userId: parseInt(session.user.id),
    };

    if (status === 'active') {
      where.isAcknowledged = false;
    }

    const alerts = await Alert.findAll({
      where,
      order: [['detectedAt', 'DESC']],
      limit,
    });

    return NextResponse.json({ alerts });
  } catch (error) {
    console.error("Error fetching alerts:", error);
    return NextResponse.json(
      { error: "Failed to fetch alerts" },
      { status: 500 }
    );
  }
}
