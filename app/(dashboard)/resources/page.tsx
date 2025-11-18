import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Phone, MessageCircle, ExternalLink, Heart, Book, Wind } from 'lucide-react';

export default async function ResourcesPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/login');
  }

  const crisisHotlines = [
    {
      name: 'National Crisis Hotline (Indonesia)',
      number: '119',
      description: '24/7 crisis support',
      available: '24/7',
    },
    {
      name: 'Mental Health Crisis Line',
      number: '021-500-454',
      description: 'Professional mental health support',
      available: '24/7',
    },
    {
      name: 'Emergency Services',
      number: '112',
      description: 'General emergency number',
      available: '24/7',
    },
    {
      name: 'Into The Light (Suicide Prevention)',
      number: '021-7256526',
      description: 'Suicide prevention hotline',
      available: 'Mon-Sun, 9 AM - 9 PM',
    },
  ];

  const selfHelpResources = [
    {
      title: 'Understanding Depression',
      description: 'Learn about symptoms, causes, and treatments for depression.',
      link: 'https://www.nimh.nih.gov/health/topics/depression',
    },
    {
      title: 'Managing Anxiety',
      description: 'Techniques and strategies to cope with anxiety.',
      link: 'https://www.nimh.nih.gov/health/topics/anxiety-disorders',
    },
    {
      title: 'Sleep Hygiene',
      description: 'Tips for better sleep and improved mental health.',
      link: 'https://www.sleepfoundation.org/sleep-hygiene',
    },
    {
      title: 'Mindfulness & Meditation',
      description: 'Introduction to mindfulness practices.',
      link: 'https://www.mindful.org/meditation/mindfulness-getting-started/',
    },
  ];

  const breathingExercises = [
    {
      name: '4-7-8 Breathing',
      steps: [
        'Breathe in through your nose for 4 seconds',
        'Hold your breath for 7 seconds',
        'Exhale slowly through your mouth for 8 seconds',
        'Repeat 3-4 times',
      ],
      benefits: 'Reduces anxiety and helps with sleep',
    },
    {
      name: 'Box Breathing',
      steps: [
        'Breathe in for 4 seconds',
        'Hold for 4 seconds',
        'Breathe out for 4 seconds',
        'Hold for 4 seconds',
        'Repeat for 2-3 minutes',
      ],
      benefits: 'Calms the nervous system and improves focus',
    },
  ];

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Resources & Support</h1>
        <p className="text-muted-foreground mt-2">
          Help is available. You don't have to go through this alone.
        </p>
      </div>

      {/* Crisis Disclaimer */}
      <Card className="border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-900 dark:text-red-100">
            <Heart className="h-5 w-5" />
            If You're in Crisis
          </CardTitle>
        </CardHeader>
        <CardContent className="text-red-800 dark:text-red-200">
          <p className="mb-4">
            If you're having thoughts of self-harm or suicide, please reach out for help immediately.
            You are not alone, and there are people who want to help you.
          </p>
          <p className="font-semibold">
            Call one of the crisis hotlines below or go to your nearest emergency room.
          </p>
        </CardContent>
      </Card>

      {/* Crisis Hotlines */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            Crisis Hotlines (Indonesia)
          </CardTitle>
          <CardDescription>24/7 support is available</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {crisisHotlines.map((hotline) => (
              <div
                key={hotline.number}
                className="flex items-start justify-between p-4 rounded-lg border hover:bg-accent transition-colors"
              >
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{hotline.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {hotline.description}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Available: {hotline.available}
                  </p>
                </div>
                <Button asChild size="lg" className="ml-4">
                  <a href={`tel:${hotline.number}`}>
                    <Phone className="mr-2 h-4 w-4" />
                    {hotline.number}
                  </a>
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Breathing Exercises */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wind className="h-5 w-5" />
            Breathing Exercises
          </CardTitle>
          <CardDescription>
            Quick techniques to calm anxiety and reduce stress
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            {breathingExercises.map((exercise) => (
              <div
                key={exercise.name}
                className="p-4 rounded-lg border bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950"
              >
                <h3 className="font-semibold text-lg mb-3">{exercise.name}</h3>
                <ol className="space-y-2 mb-4">
                  {exercise.steps.map((step, index) => (
                    <li key={index} className="text-sm flex items-start gap-2">
                      <span className="font-semibold text-primary">{index + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
                <p className="text-sm text-muted-foreground italic">
                  Benefits: {exercise.benefits}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Self-Help Resources */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Book className="h-5 w-5" />
            Self-Help Articles & Resources
          </CardTitle>
          <CardDescription>
            Educational materials to learn more about mental health
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {selfHelpResources.map((resource) => (
              <div
                key={resource.title}
                className="flex items-start justify-between p-4 rounded-lg border hover:bg-accent transition-colors"
              >
                <div className="flex-1">
                  <h3 className="font-semibold">{resource.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {resource.description}
                  </p>
                </div>
                <Button asChild variant="outline" className="ml-4">
                  <a href={resource.link} target="_blank" rel="noopener noreferrer">
                    Read More
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Professional Help */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Finding Professional Help
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            If you're experiencing persistent mental health challenges, consider reaching out to a licensed mental health professional:
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>Psychologist or Psychiatrist</li>
            <li>Licensed Therapist or Counselor</li>
            <li>Your primary care physician for referrals</li>
            <li>Online therapy platforms (BetterHelp, Talkspace, etc.)</li>
          </ul>
          <p className="text-sm text-muted-foreground italic">
            Remember: This app is for self-monitoring and is not a substitute for professional medical advice, diagnosis, or treatment.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
