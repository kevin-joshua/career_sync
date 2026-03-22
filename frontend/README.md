# CareerSync AI Frontend

A Next.js 14 frontend application for CareerSync AI - a platform that provides AI-powered skill assessments and personalized learning roadmaps for career development.

## Features

- 🧠 **AI-Powered Assessments**: Personalized skill evaluations using advanced AI technology
- 🎯 **Personalized Roadmaps**: 8-week learning plans with specific tasks and curated resources
- 📊 **Progress Tracking**: Detailed analytics and milestone achievements
- 📱 **Responsive Design**: Works seamlessly across desktop and mobile devices
- 🔐 **Authentication**: Secure user authentication with NextAuth.js
- 🎨 **Modern UI**: Clean, professional interface built with Tailwind CSS

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: NextAuth.js
- **HTTP Client**: Axios
- **Charts**: Recharts
- **Forms**: React Hook Form
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Backend API running (see backend folder)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd career_sync/frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.local.example .env.local
   ```

   Edit `.env.local` with your configuration:
   ```env
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your-nextauth-secret-key
   NEXT_PUBLIC_API_URL=http://localhost:8000

   # Optional: Google OAuth
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Demo Account

For testing purposes, you can use the demo account:
- **Email**: demo@careersync.ai
- **Password**: demo123

## Project Structure

```
frontend/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Authentication pages
│   │   ├── login/         # Login page
│   │   └── register/      # Registration page
│   ├── dashboard/         # Protected dashboard pages
│   │   ├── assessment/    # Skill assessment interface
│   │   ├── analysis/      # Results with radar chart
│   │   ├── roadmap/       # Learning plan management
│   │   └── page.tsx       # Career goal selection
│   ├── api/auth/          # NextAuth API routes
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Landing page
├── components/            # Reusable React components
│   ├── CareerCard.tsx     # Career role selection cards
│   ├── Navigation.tsx     # Main navigation bar
│   ├── RadarChart.tsx     # Skill visualization chart
│   ├── RoadmapStep.tsx    # Weekly learning plan component
│   └── SkillCard.tsx      # Individual skill display
├── lib/                   # Utility libraries
│   ├── api.ts             # API client configuration
│   └── auth.ts            # NextAuth configuration
├── types/                 # TypeScript type definitions
│   ├── assessment.ts      # Assessment-related types
│   ├── common.ts          # Common/shared types
│   ├── roadmap.ts         # Roadmap-related types
│   └── index.ts           # Type exports
└── middleware.ts          # Route protection middleware
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## API Integration

The frontend integrates with the FastAPI backend through the following endpoints:

### Assessment API
- `POST /api/v1/assess/generate-questions` - Generate assessment questions
- `POST /api/v1/assess/submit` - Submit assessment answers

### Roadmap API
- `POST /api/v1/roadmap/generate` - Generate learning roadmap
- `GET /api/v1/roadmap/{user_id}` - Get user roadmaps

### Progress API
- `POST /api/v1/progress/update` - Update task completion
- `GET /api/v1/progress/{roadmap_id}` - Get progress statistics

## Features Overview

### 1. Landing Page
- Professional hero section with clear value proposition
- Feature highlights and social proof
- User testimonials and success stories
- Call-to-action for user registration

### 2. Authentication
- Email/password registration and login
- Google OAuth integration (configurable)
- Secure session management with NextAuth.js
- Protected route middleware

### 3. Dashboard
- Career goal selection with role descriptions
- Interactive skill assessment interface
- Multiple question types (MCQ, rating, text input)
- Progress tracking through assessment

### 4. Analysis & Results
- Comprehensive skill analysis with AI insights
- Interactive radar chart visualization
- Detailed skill gap breakdown
- Personalized recommendations

### 5. Learning Roadmap
- 8-week structured learning plan
- Task management with completion tracking
- Curated learning resources
- Progress visualization and milestones

## Customization

### Adding New Career Roles

Edit `app/dashboard/page.tsx` to add new career options:

```typescript
const careerRoles = [
  {
    id: 'new-role',
    title: 'New Role Title',
    description: 'Role description...',
    skills: ['Skill 1', 'Skill 2'],
    industry: 'Industry',
    demandLevel: 'high' as const,
  },
  // ... existing roles
];
```

### Styling Customization

The application uses Tailwind CSS. Customize the design by:

1. Editing `tailwind.config.js` for theme customization
2. Modifying component styles in individual files
3. Updating `app/globals.css` for global styles

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Configure environment variables in Vercel dashboard
4. Deploy automatically on push

### Other Platforms

The application can be deployed on any platform that supports Next.js:

- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXTAUTH_URL` | Application URL | Yes |
| `NEXTAUTH_SECRET` | Secret for NextAuth.js | Yes |
| `NEXT_PUBLIC_API_URL` | Backend API URL | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | No |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | No |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Contact the development team

---

Built with ❤️ using Next.js and TypeScript