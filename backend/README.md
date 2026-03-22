# CareerSync AI Backend

FastAPI backend for CareerSync AI - an intelligent career development platform that helps users identify skill gaps through AI-powered assessments and generates personalized learning roadmaps.

## Features

- 🤖 **AI-Powered Assessments**: Generate dynamic questions using Claude AI
- 📊 **Skill Gap Analysis**: Compare user skills against industry benchmarks
- 🗺️ **Personalized Roadmaps**: 8-week learning plans tailored to individual gaps
- 📈 **Progress Tracking**: Monitor learning progress and update readiness scores
- 🔐 **Secure Authentication**: Supabase-based JWT authentication
- 🏗️ **Scalable Architecture**: FastAPI with async support

## Technology Stack

- **Framework**: FastAPI with Python 3.11
- **Database**: PostgreSQL via Supabase
- **Authentication**: Supabase Auth (JWT tokens)
- **AI Service**: Anthropic Claude API (claude-sonnet-4-5)
- **Validation**: Pydantic v2
- **Database Client**: supabase-py

## Quick Start

### Prerequisites

- Python 3.11+
- Supabase account and project
- Anthropic Claude API key

### Installation

1. **Clone and navigate to the backend directory**:
   ```bash
   cd careersync-backend
   ```

2. **Create a virtual environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\\Scripts\\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your actual credentials
   ```

5. **Set up Supabase database** (see Database Setup section below)

6. **Run the application**:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

The API will be available at:
- **API**: http://localhost:8000
- **Interactive Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## Database Setup

Create the following tables in your Supabase SQL editor:

### 1. Assessments Table

```sql
CREATE TABLE assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    career_role TEXT NOT NULL,
    skill_scores JSONB NOT NULL,
    gap_analysis JSONB NOT NULL,
    readiness_score FLOAT NOT NULL CHECK (readiness_score >= 0 AND readiness_score <= 100),
    ai_insights JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only access their own assessments
CREATE POLICY "Users can access own assessments" ON assessments
    FOR ALL USING (auth.uid() = user_id);
```

### 2. Roadmaps Table

```sql
CREATE TABLE roadmaps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
    career_role TEXT NOT NULL,
    readiness_score FLOAT NOT NULL CHECK (readiness_score >= 0 AND readiness_score <= 100),
    steps JSONB NOT NULL,
    completed_tasks JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE roadmaps ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only access their own roadmaps
CREATE POLICY "Users can access own roadmaps" ON roadmaps
    FOR ALL USING (auth.uid() = user_id);

-- Update trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_roadmaps_updated_at
    BEFORE UPDATE ON roadmaps
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

## Environment Configuration

Create a `.env` file with the following variables:

```bash
# Supabase Configuration
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_JWT_SECRET=your_supabase_jwt_secret

# Anthropic Configuration
ANTHROPIC_API_KEY=your_anthropic_api_key

# Application Configuration
ENVIRONMENT=development
FRONTEND_URL=http://localhost:3000
```

### Getting Supabase Credentials

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Navigate to Settings → API
3. Copy the Project URL and anon/public key
4. For JWT secret, go to Settings → API → JWT Settings

### Getting Anthropic API Key

1. Sign up at [Anthropic Console](https://console.anthropic.com/)
2. Navigate to API Keys section
3. Create a new API key

## API Endpoints

### Assessment Endpoints

- `POST /api/v1/assess/generate-questions` - Generate assessment questions
- `POST /api/v1/assess/submit` - Submit assessment answers

### Roadmap Endpoints

- `POST /api/v1/roadmap/generate` - Generate learning roadmap
- `GET /api/v1/roadmap/{user_id}` - Get user's roadmaps

### Progress Endpoints

- `POST /api/v1/progress/update` - Update task completion progress

### Health Endpoints

- `GET /` - Basic health check
- `GET /health` - Detailed health information

## Supported Career Roles

- **Software Developer**: Full-stack development skills
- **AI/ML Engineer**: Machine learning and data science
- **UI/UX Designer**: Design and user experience
- **Cybersecurity Analyst**: Security and risk management

Each role has 15 predefined skills with target benchmark scores (0-10 scale).

## Authentication

All API endpoints (except health checks) require authentication via Supabase JWT tokens:

```bash
Authorization: Bearer <supabase_jwt_token>
```

Users can only access their own data due to Row Level Security policies.

## Development

### Project Structure

```
app/
├── main.py              # FastAPI application
├── core/               # Core configuration
│   ├── config.py       # Settings management
│   ├── supabase.py     # Database client
│   └── auth.py         # Authentication
├── schemas/            # Pydantic models
│   ├── assessment.py   # Assessment schemas
│   └── roadmap.py      # Roadmap schemas
├── services/           # Business logic
│   ├── ai_service.py   # Claude API integration
│   ├── gap_service.py  # Skill gap analysis
│   └── benchmark_service.py # Role benchmarks
├── routers/            # API endpoints
│   ├── assessment.py   # Assessment routes
│   ├── roadmap.py      # Roadmap routes
│   └── progress.py     # Progress routes
└── data/
    └── benchmarks.json # Career role benchmarks
```

### Running Tests

```bash
# Install test dependencies
pip install pytest pytest-asyncio httpx

# Run tests
pytest
```

### Code Quality

```bash
# Format code
pip install black
black app/

# Lint code
pip install flake8
flake8 app/
```

## Deployment

### Using Docker

```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY app/ ./app/
EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Environment Variables for Production

Set `ENVIRONMENT=production` and ensure all secrets are securely configured.

## API Usage Examples

### Generate Questions

```python
import requests

response = requests.post(
    "http://localhost:8000/api/v1/assess/generate-questions",
    headers={"Authorization": "Bearer <your_jwt_token>"},
    json={"career_role": "Software Developer"}
)

questions = response.json()["questions"]
```

### Submit Assessment

```python
answers = [
    {"question_id": 1, "answer": "A"},
    {"question_id": 2, "answer": "8"},
    {"question_id": 3, "answer": "Python is a versatile programming language..."}
]

response = requests.post(
    "http://localhost:8000/api/v1/assess/submit",
    headers={"Authorization": "Bearer <your_jwt_token>"},
    json={
        "career_role": "Software Developer",
        "answers": answers
    }
)

assessment = response.json()
print(f"Readiness Score: {assessment['readiness_score']}%")
```

## Support

For questions and support:

1. Check the [API documentation](http://localhost:8000/docs)
2. Review this README
3. Check application logs for error details
4. Ensure all environment variables are correctly configured

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.