import bcrypt from 'bcrypt';
import { User, JournalEntry, syncDatabase } from '../lib/db/models';
import { subDays } from 'date-fns';

async function seed() {
  try {
    console.log('Starting database seeding...');

    // Sync database first
    await syncDatabase();

    // Create a demo user
    const hashedPassword = await bcrypt.hash('password123', 10);

    const [user] = await User.findOrCreate({
      where: { email: 'demo@example.com' },
      defaults: {
        email: 'demo@example.com',
        password: hashedPassword,
        name: 'Demo User',
      },
    });

    console.log('Demo user created:', user.email);

    // Create sample journal entries
    const today = new Date();

    const sampleEntries = [
      // Week 1 - Generally good mood
      {
        userId: user.id,
        entryDate: subDays(today, 30),
        moodRating: 7,
        emotionCategory: 'happy' as const,
        content: 'Started a new project at work today. Feeling motivated and excited about the possibilities. Had a great conversation with my team.',
        activities: ['work', 'exercise'],
        sleepQuality: 4,
        energyLevel: 4,
        tags: ['productive', 'motivation'],
        status: 'published' as const,
      },
      {
        userId: user.id,
        entryDate: subDays(today, 29),
        moodRating: 6,
        emotionCategory: 'energetic' as const,
        content: 'Went for a morning run. Feeling energized for the day ahead. Work was productive.',
        activities: ['exercise', 'work'],
        sleepQuality: 5,
        energyLevel: 5,
        tags: ['exercise', 'morning'],
        status: 'published' as const,
      },
      // Week 2 - Some anxiety creeping in
      {
        userId: user.id,
        entryDate: subDays(today, 22),
        moodRating: 5,
        emotionCategory: 'anxious' as const,
        content: 'Feeling a bit worried about the upcoming deadline. Had trouble focusing today. Trying to stay positive.',
        activities: ['work'],
        sleepQuality: 3,
        energyLevel: 3,
        tags: ['work', 'deadline'],
        status: 'published' as const,
      },
      {
        userId: user.id,
        entryDate: subDays(today, 21),
        moodRating: 4,
        emotionCategory: 'stressed' as const,
        content: 'Work pressure is mounting. Feeling overwhelmed with tasks. Need to find better ways to manage stress.',
        activities: ['work'],
        sleepQuality: 2,
        energyLevel: 2,
        tags: ['stress', 'overwhelmed'],
        status: 'published' as const,
      },
      // Week 3 - Low mood period
      {
        userId: user.id,
        entryDate: subDays(today, 15),
        moodRating: 3,
        emotionCategory: 'sad' as const,
        content: 'Feeling really down today. Everything seems difficult. Had a hard time getting out of bed.',
        activities: ['sleep'],
        sleepQuality: 2,
        energyLevel: 2,
        tags: ['low', 'tired'],
        status: 'published' as const,
      },
      {
        userId: user.id,
        entryDate: subDays(today, 14),
        moodRating: 3,
        emotionCategory: 'sad' as const,
        content: 'Another tough day. Feeling lonely and isolated. Not much energy to do anything.',
        activities: ['relaxation'],
        sleepQuality: 3,
        energyLevel: 1,
        tags: ['lonely'],
        status: 'published' as const,
      },
      {
        userId: user.id,
        entryDate: subDays(today, 13),
        moodRating: 4,
        emotionCategory: 'neutral' as const,
        content: 'Trying to push through. Talked to a friend which helped a bit. Baby steps.',
        activities: ['social'],
        sleepQuality: 3,
        energyLevel: 2,
        tags: ['friends', 'support'],
        status: 'published' as const,
      },
      // Week 4 - Recovering
      {
        userId: user.id,
        entryDate: subDays(today, 7),
        moodRating: 6,
        emotionCategory: 'happy' as const,
        content: 'Feeling much better today! Went for a walk and enjoyed the fresh air. Perspective is shifting.',
        activities: ['exercise', 'relaxation'],
        sleepQuality: 4,
        energyLevel: 4,
        tags: ['improvement', 'nature'],
        status: 'published' as const,
      },
      {
        userId: user.id,
        entryDate: subDays(today, 6),
        moodRating: 7,
        emotionCategory: 'energetic' as const,
        content: 'Great day! Accomplished a lot at work. Feeling proud of myself. Had dinner with friends.',
        activities: ['work', 'social', 'hobby'],
        sleepQuality: 4,
        energyLevel: 4,
        tags: ['productive', 'social'],
        status: 'published' as const,
      },
      // Recent entries
      {
        userId: user.id,
        entryDate: subDays(today, 3),
        moodRating: 8,
        emotionCategory: 'happy' as const,
        content: 'Reflecting on how far I\'ve come. Grateful for the support system around me. Feeling optimistic about the future.',
        activities: ['relaxation', 'social'],
        sleepQuality: 5,
        energyLevel: 4,
        tags: ['gratitude', 'reflection'],
        status: 'published' as const,
      },
      {
        userId: user.id,
        entryDate: subDays(today, 1),
        moodRating: 7,
        emotionCategory: 'energetic' as const,
        content: 'Productive day! Worked on my hobby project and it\'s coming along nicely. Exercise routine is back on track.',
        activities: ['hobby', 'exercise'],
        sleepQuality: 4,
        energyLevel: 5,
        tags: ['hobby', 'routine'],
        status: 'published' as const,
      },
      {
        userId: user.id,
        entryDate: today,
        moodRating: 8,
        emotionCategory: 'happy' as const,
        content: 'Good day overall. Feeling balanced and content. Looking forward to tomorrow.',
        activities: ['work', 'relaxation'],
        sleepQuality: 4,
        energyLevel: 4,
        tags: ['balance', 'contentment'],
        status: 'published' as const,
      },
    ];

    // Create entries
    for (const entry of sampleEntries) {
      await JournalEntry.create(entry);
    }

    console.log(`Created ${sampleEntries.length} sample journal entries`);
    console.log('\nSeed completed successfully!');
    console.log('\nDemo User Credentials:');
    console.log('Email: demo@example.com');
    console.log('Password: password123');

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
