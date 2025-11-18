import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { z } from "zod";
import { JournalEntry } from "@/lib/db/models";
import { detectPatterns, createAlertsFromPatterns } from "@/lib/analysis/patternDetector";

const journalUpdateSchema = z.object({
  entryDate: z.string().datetime().optional(),
  moodRating: z.number().min(1).max(10).optional(),
  emotionCategory: z.enum(['happy', 'sad', 'anxious', 'angry', 'neutral', 'stressed', 'energetic']).optional(),
  content: z.string().min(1).optional(),
  activities: z.array(z.enum(['work', 'exercise', 'social', 'relaxation', 'hobby', 'sleep'])).optional(),
  sleepQuality: z.number().min(1).max(5).nullable().optional(),
  energyLevel: z.number().min(1).max(5).nullable().optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(['draft', 'published']).optional(),
});

// GET single journal entry
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const entry = await JournalEntry.findOne({
      where: {
        id: parseInt(params.id),
        userId: parseInt(session.user.id),
      },
    });

    if (!entry) {
      return NextResponse.json(
        { error: "Journal entry not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ entry });
  } catch (error) {
    console.error("Error fetching journal entry:", error);
    return NextResponse.json(
      { error: "Failed to fetch journal entry" },
      { status: 500 }
    );
  }
}

// PUT update journal entry
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = journalUpdateSchema.parse(body);

    const entry = await JournalEntry.findOne({
      where: {
        id: parseInt(params.id),
        userId: parseInt(session.user.id),
      },
    });

    if (!entry) {
      return NextResponse.json(
        { error: "Journal entry not found" },
        { status: 404 }
      );
    }

    // Update entry
    const updateData: any = {};
    if (validatedData.entryDate) updateData.entryDate = new Date(validatedData.entryDate);
    if (validatedData.moodRating) updateData.moodRating = validatedData.moodRating;
    if (validatedData.emotionCategory) updateData.emotionCategory = validatedData.emotionCategory;
    if (validatedData.content) updateData.content = validatedData.content;
    if (validatedData.activities) updateData.activities = validatedData.activities;
    if (validatedData.sleepQuality !== undefined) updateData.sleepQuality = validatedData.sleepQuality;
    if (validatedData.energyLevel !== undefined) updateData.energyLevel = validatedData.energyLevel;
    if (validatedData.tags) updateData.tags = validatedData.tags;
    if (validatedData.status) updateData.status = validatedData.status;

    await entry.update(updateData);

    // Trigger pattern detection if published
    if (entry.status === 'published') {
      detectPatterns(parseInt(session.user.id))
        .then(patterns => createAlertsFromPatterns(parseInt(session.user.id), patterns))
        .catch(err => console.error('Pattern detection error:', err));
    }

    return NextResponse.json({
      entry,
      message: "Journal entry updated successfully",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Error updating journal entry:", error);
    return NextResponse.json(
      { error: "Failed to update journal entry" },
      { status: 500 }
    );
  }
}

// DELETE journal entry
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const entry = await JournalEntry.findOne({
      where: {
        id: parseInt(params.id),
        userId: parseInt(session.user.id),
      },
    });

    if (!entry) {
      return NextResponse.json(
        { error: "Journal entry not found" },
        { status: 404 }
      );
    }

    await entry.destroy();

    return NextResponse.json({
      message: "Journal entry deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting journal entry:", error);
    return NextResponse.json(
      { error: "Failed to delete journal entry" },
      { status: 500 }
    );
  }
}
