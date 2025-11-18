import Link from 'next/link';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Navbar from '@/components/layout/Navbar';
import {
  Heart,
  BookOpen,
  TrendingUp,
  Shield,
  Brain,
  BarChart3,
  AlertCircle,
} from 'lucide-react';

export default async function HomePage() {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect('/dashboard');
  }

  const features = [
    {
      icon: <BookOpen className="h-10 w-10 text-blue-600" />,
      title: 'Daily Journaling',
      description: 'Write freely about your thoughts, feelings, and experiences in a private digital journal.',
    },
    {
      icon: <Brain className="h-10 w-10 text-purple-600" />,
      title: 'Pattern Detection',
      description: 'AI-powered analysis detects patterns of depression, anxiety, and other mental health concerns.',
    },
    {
      icon: <TrendingUp className="h-10 w-10 text-green-600" />,
      title: 'Mood Tracking',
      description: 'Track your mood, emotions, sleep quality, and energy levels to identify trends over time.',
    },
    {
      icon: <BarChart3 className="h-10 w-10 text-orange-600" />,
      title: 'Insights & Analytics',
      description: 'Visualize your mental health journey with charts, trends, and personalized insights.',
    },
    {
      icon: <AlertCircle className="h-10 w-10 text-red-600" />,
      title: 'Smart Alerts',
      description: 'Receive timely alerts when concerning patterns are detected, with recommendations for support.',
    },
    {
      icon: <Shield className="h-10 w-10 text-indigo-600" />,
      title: 'Privacy First',
      description: 'Your data is encrypted and private. We never share your personal information.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 text-white">
        <div className="container mx-auto px-4 py-24 md:py-32 relative">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-lg flex items-center justify-center">
                <Heart className="h-12 w-12 text-white" />
              </div>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Your Mental Health Matters
            </h1>
            <p className="text-xl md:text-2xl text-white/90">
              Track your wellbeing through journaling. Get insights. Find patterns. Take control of your mental health journey.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
              <Link href="/register">
                <Button size="lg" className="bg-white text-purple-600 hover:bg-white/90 text-lg px-8">
                  Get Started Free
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white text-white hover:bg-white/10 text-lg px-8"
                >
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Powerful Features for Your Wellbeing
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to monitor and improve your mental health in one place
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <Card key={index} className="border-2 hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="mb-4">{feature.icon}</div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How It Works
            </h2>
          </div>

          <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-xl">
                1
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Create Your Account</h3>
                <p className="text-muted-foreground">
                  Sign up in seconds with just your email. Your data is encrypted and secure.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center text-purple-600 dark:text-purple-400 font-bold text-xl">
                2
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Start Journaling Daily</h3>
                <p className="text-muted-foreground">
                  Write about your day, rate your mood, track sleep and activities. It only takes a few minutes.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center text-green-600 dark:text-green-400 font-bold text-xl">
                3
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Get Insights & Support</h3>
                <p className="text-muted-foreground">
                  View trends, receive alerts when patterns emerge, and access mental health resources when needed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="py-12 bg-amber-50 dark:bg-amber-950 border-y border-amber-200 dark:border-amber-800">
        <div className="container mx-auto px-4">
          <Card className="max-w-3xl mx-auto border-amber-200 dark:border-amber-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-900 dark:text-amber-100">
                <AlertCircle className="h-5 w-5" />
                Important Disclaimer
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-amber-900 dark:text-amber-100">
              <p>
                MindJournal is a self-monitoring tool designed to help you track your mental health patterns.
                <strong> It is not a substitute for professional medical advice, diagnosis, or treatment.</strong> If
                you're experiencing a mental health crisis or having thoughts of self-harm, please contact a mental
                health professional or crisis hotline immediately.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Start Your Mental Health Journey Today
          </h2>
          <p className="text-xl mb-8 text-white/90">
            Join others who are taking control of their mental wellbeing
          </p>
          <Link href="/register">
            <Button size="lg" className="bg-white text-purple-600 hover:bg-white/90 text-lg px-8">
              Create Free Account
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2024 MindJournal. Built with care for your mental health.</p>
          <p className="mt-2">
            If you're in crisis, call: <strong>119</strong> (Indonesia) | <strong>112</strong> (Emergency)
          </p>
        </div>
      </footer>
    </div>
  );
}
