# MindJournal - Mental Health Monitoring Through Digital Journaling

A fullstack web application for tracking mental health through daily journaling, with intelligent pattern detection and insights powered by Next.js 14, PostgreSQL, and Sequelize ORM.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-14+-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-blue)

## 🌟 Features

### Core Features
- **Daily Journaling**: Write freely about thoughts, feelings, and experiences in a private digital journal
- **Mood Tracking**: Track mood (1-10), emotions, sleep quality, energy levels, and daily activities
- **Pattern Detection**: AI-powered analysis detects patterns of depression, anxiety, and mental health concerns
- **Smart Alerts**: Receive timely alerts when concerning patterns emerge with actionable recommendations
- **Analytics & Insights**: Visualize mental health journey with interactive charts and personalized insights
- **Resources & Support**: Access crisis hotlines, self-help resources, and breathing exercises
- **Privacy First**: Encrypted data, secure authentication, and complete user control

### Technical Features
- **Authentication**: NextAuth.js with email/password credentials
- **Protected Routes**: Server-side session management
- **Real-time Pattern Analysis**: Automated detection on journal submission
- **Data Export**: Export all journal entries in JSON format
- **Responsive Design**: Mobile-friendly interface with Tailwind CSS
- **Dark Mode**: Full dark mode support

## 🏗️ Tech Stack

- **Framework**: [Next.js 14+](https://nextjs.org/) with App Router
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Database**: [PostgreSQL](https://www.postgresql.org/)
- **ORM**: [Sequelize](https://sequelize.org/)
- **Authentication**: [NextAuth.js](https://next-auth.js.org/) v5 (beta)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) v4
- **Charts**: [Recharts](https://recharts.org/)
- **Validation**: [Zod](https://zod.dev/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Date Handling**: [date-fns](https://date-fns.org/)

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **PostgreSQL**: v14.0 or higher

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/mental-health-journal.git
cd mental-health-journal
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

#### Create PostgreSQL Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE mental_health_db;

# Exit psql
\q
```

### 4. Environment Configuration

Create a `.env.local` file in the root directory:

```bash
cp .env.example .env.local
```

Edit `.env.local` and configure your environment variables:

```env
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/mental_health_db

# NextAuth Configuration
NEXTAUTH_SECRET=your-secret-key-here-min-32-characters
NEXTAUTH_URL=http://localhost:3000

# Environment
NODE_ENV=development
```

#### Generate NextAuth Secret

```bash
openssl rand -base64 32
```

### 5. Run Database Migrations

```bash
npm run migrate
```

This will create all necessary tables in your PostgreSQL database.

### 6. (Optional) Seed Sample Data

```bash
npm run seed
```

This creates a demo user with sample journal entries:
- **Email**: `demo@example.com`
- **Password**: `password123`

### 7. Start Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
mental-health-journal/
├── app/                        # Next.js App Router
│   ├── (auth)/                # Authentication routes (group)
│   │   ├── login/            # Login page
│   │   └── register/         # Registration page
│   ├── (dashboard)/          # Protected dashboard routes (group)
│   │   ├── dashboard/        # Main dashboard
│   │   ├── journal/          # Journal management
│   │   │   ├── new/          # Create journal entry
│   │   │   └── [id]/         # Edit journal entry
│   │   ├── analytics/        # Analytics & insights
│   │   ├── resources/        # Mental health resources
│   │   └── settings/         # User settings
│   ├── api/                   # API routes
│   │   ├── auth/             # NextAuth endpoints
│   │   ├── journal/          # Journal CRUD
│   │   ├── analysis/         # Mood analysis
│   │   └── alerts/           # Alert management
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Home page
├── components/                # React components
│   ├── ui/                   # shadcn/ui components
│   ├── dashboard/            # Dashboard components
│   ├── journal/              # Journal components
│   ├── alerts/               # Alert components
│   └── layout/               # Layout components
├── lib/                       # Utilities & configuration
│   ├── db/                   # Database configuration
│   │   ├── models/           # Sequelize models
│   │   └── sequelize.ts      # Database connection
│   ├── analysis/             # Analysis algorithms
│   │   ├── moodAnalyzer.ts   # Mood analysis
│   │   ├── patternDetector.ts # Pattern detection
│   │   └── sentimentAnalysis.ts # Sentiment analysis
│   ├── auth.ts               # NextAuth configuration
│   └── utils.ts              # Utility functions
├── scripts/                   # Database scripts
│   ├── migrate.ts            # Run migrations
│   └── seed.ts               # Seed sample data
├── types/                     # TypeScript type definitions
│   └── index.ts
├── public/                    # Static assets
├── .env.example              # Environment variables template
├── .env.local                # Environment variables (git-ignored)
├── next.config.ts            # Next.js configuration
├── tailwind.config.ts        # Tailwind CSS configuration
├── tsconfig.json             # TypeScript configuration
└── package.json              # Dependencies & scripts
```

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Journal Entries Table
```sql
CREATE TABLE journal_entries (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  entry_date TIMESTAMP NOT NULL,
  mood_rating INTEGER CHECK (mood_rating >= 1 AND mood_rating <= 10),
  emotion_category VARCHAR(50),
  content TEXT,
  activities JSONB,
  sleep_quality INTEGER CHECK (sleep_quality >= 1 AND sleep_quality <= 5),
  energy_level INTEGER CHECK (energy_level >= 1 AND energy_level <= 5),
  tags JSONB,
  status VARCHAR(20) DEFAULT 'published',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Alerts Table
```sql
CREATE TABLE alerts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  alert_type VARCHAR(50),
  severity VARCHAR(20),
  title VARCHAR(255),
  description TEXT,
  recommendations TEXT,
  detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  acknowledged_at TIMESTAMP,
  is_acknowledged BOOLEAN DEFAULT FALSE
);
```

### Mood Analysis Table
```sql
CREATE TABLE mood_analysis (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  analysis_date DATE,
  avg_mood_7d DECIMAL(3,2),
  avg_mood_14d DECIMAL(3,2),
  avg_mood_30d DECIMAL(3,2),
  trend VARCHAR(20),
  analysis_data JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🧠 Pattern Detection Algorithm

The application uses sophisticated algorithms to detect mental health patterns:

### Depression Pattern Detection
- Mood rating consistently < 4 for 7+ consecutive days
- High frequency of negative keywords (sad, hopeless, tired, etc.)
- Significant mood drop (>3 points) within 3 days
- Creates **Warning** level alert

### Anxiety Pattern Detection
- "Anxious" or "Stressed" emotion appears >4 times in a week
- High frequency of anxiety keywords (worried, nervous, panic, etc.)
- Sleep quality consistently < 3 for 5+ days
- Creates **Warning** or **Info** level alert

### Red Flag Detection
- Detection of critical keywords (suicide, self-harm, etc.)
- Creates **Critical** level alert with immediate resources
- Provides crisis hotline information

### Sleep Issue Detection
- Poor sleep quality (< 3/5) for 5+ consecutive days
- Creates **Info** level alert with sleep hygiene tips

## 🛠️ Available Scripts

```bash
# Development
npm run dev          # Start development server

# Production
npm run build        # Build for production
npm start            # Start production server

# Database
npm run migrate      # Run database migrations
npm run seed         # Seed sample data

# Code Quality
npm run lint         # Run ESLint
```

## 🔐 Security Features

- **Password Hashing**: bcrypt with salt rounds of 10
- **Session Management**: JWT-based sessions with httpOnly cookies
- **CSRF Protection**: Built-in NextAuth CSRF protection
- **SQL Injection Prevention**: Sequelize ORM parameterized queries
- **Input Validation**: Zod schema validation on all inputs
- **Secure Headers**: Next.js security headers
- **Data Privacy**: User data isolated per account

## 🚢 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import repository in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy

### Database Options

- **Vercel Postgres**: Integrated PostgreSQL
- **Supabase**: Free tier available
- **Neon**: Serverless PostgreSQL
- **AWS RDS**: Production-grade PostgreSQL
- **Railway**: Simple deployment with database

### Environment Variables for Production

```env
DATABASE_URL=postgresql://user:pass@host:5432/dbname
NEXTAUTH_SECRET=production-secret-key
NEXTAUTH_URL=https://yourdomain.com
NODE_ENV=production
```

## ⚠️ Important Disclaimers

**This application is for self-monitoring purposes only.**

- **Not a Medical Device**: This app is NOT a substitute for professional medical advice, diagnosis, or treatment
- **Crisis Support**: If you're experiencing a mental health crisis, contact emergency services or crisis hotlines immediately
- **Professional Help**: Always seek the advice of qualified health providers with questions regarding medical conditions
- **Data Usage**: Pattern detection is automated and may not be 100% accurate

## 🆘 Crisis Resources (Indonesia)

- **National Crisis Hotline**: 119
- **Mental Health Crisis Line**: 021-500-454
- **Emergency Services**: 112
- **Into The Light (Suicide Prevention)**: 021-7256526

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👏 Acknowledgments

- **shadcn/ui** for beautiful UI components
- **Next.js** team for the amazing framework
- **Mental health professionals** for guidance on pattern detection criteria
- **Open source community** for tools and inspiration

## 📧 Support

For support, please open an issue in the GitHub repository or contact the maintainers.

---

**Built with ❤️ for mental health awareness**

Remember: Your mental health matters. If you're struggling, please reach out for help.
