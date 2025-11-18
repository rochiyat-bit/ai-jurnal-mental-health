import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { z } from "zod";
import { JournalEntry } from "@/lib/db/models";
import { detectPatterns, createAlertsFromPatterns } from "@/lib/analysis/patternDetector";
import { Op } from "sequelize";

const journalSchema = z.object({
  entryDate: z.string().datetime(),
  moodRating: z.number().min(1).max(10),
  emotionCategory: z.enum(['happy', 'sad', 'anxious', 'angry', 'neutral', 'stressed', 'energetic']),
  content: z.string().min(1, "Content is required"),
  activities: z.array(z.enum(['work', 'exercise', 'social', 'relaxation', 'hobby', 'sleep'])),
  sleepQuality: z.number().min(1).max(5).nullable(),
  energyLevel: z.number().min(1).max(5).nullable(),
  tags: z.array(z.string()).default([]),
  status: z.enum(['draft', 'published']).default('published'),
});

// GET all journal entries
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');
    const status = searchParams.get('status') || 'published';

    const where: any = {
      userId: parseInt(session.user.id),
    };

    if (status !== 'all') {
      where.status = status;
    }

    const { rows: entries, count } = await JournalEntry.findAndCountAll({
      where,
      order: [['entryDate', 'DESC']],
      limit,
      offset,
    });

    return NextResponse.json({
      entries,
      total: count,
      limit,
      offset,
    });
  } catch (error) {
    console.error("Error fetching journal entries:", error);
    return NextResponse.json(
      { error: "Failed to fetch journal entries" },
      { status: 500 }
    );
  }
}

// POST create new journal entry
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = journalSchema.parse(body);

    // Create journal entry
    const entry = await JournalEntry.create({
      userId: parseInt(session.user.id),
      entryDate: new Date(validatedData.entryDate),
      moodRating: validatedData.moodRating,
      emotionCategory: validatedData.emotionCategory,
      content: validatedData.content,
      activities: validatedData.activities,
      sleepQuality: validatedData.sleepQuality,
      energyLevel: validatedData.energyLevel,
      tags: validatedData.tags,
      status: validatedData.status,
    });

    // Trigger pattern detection if published
    if (validatedData.status === 'published') {
      // Run async without blocking response
      detectPatterns(parseInt(session.user.id))
        .then(patterns => createAlertsFromPatterns(parseInt(session.user.id), patterns))
        .catch(err => console.error('Pattern detection error:', err));
    }

    return NextResponse.json(
      { entry, message: "Journal entry created successfully" },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Error creating journal entry:", error);
    return NextResponse.json(
      { error: "Failed to create journal entry" },
      { status: 500 }
    );
  }
}
