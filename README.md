# SwiftSitemap

A production-ready web application for generating XML sitemaps from website URLs.

## Features

- **Lightning Fast**: Generate sitemaps in seconds using optimized crawling
- **SEO Optimized**: Perfect XML sitemaps ready for search engines
- **Google Search Console Ready**: Direct submission to Google Search Console
- **Multiple Formats**: XML, HTML, and JSON sitemap formats
- **Real-time Progress**: Live updates during crawling process
- **Secure**: JWT authentication, rate limiting, and SSRF protection

## Tech Stack

### Frontend
- Next.js (TypeScript)
- Tailwind CSS
- React Query
- Socket.IO Client
- Framer Motion

### Backend
- NestJS (TypeScript)
- Prisma ORM + PostgreSQL
- Redis + BullMQ
- Socket.IO
- JWT Authentication

### Infrastructure
- Docker & Docker Compose
- AWS S3 / Cloudflare R2
- GitHub Actions CI/CD

## Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- Git

### Local Development

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd sitemap-generator
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp server/.env.example server/.env
   cp frontend/.env.example frontend/.env.local
   ```

3. **Start services with Docker:**
   ```bash
   npm run docker:up
   ```

4. **Run database migrations:**
   ```bash
   cd server
   npm run prisma:migrate:dev
   ```

5. **Start development servers:**
   ```bash
   npm run dev
   ```

6. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - API Documentation: http://localhost:3001/api

### Manual Setup (without Docker)

1. **Start PostgreSQL and Redis:**
   ```bash
   # Using Docker for databases only
   docker run -d --name postgres -p 5432:5432 -e POSTGRES_PASSWORD=password postgres:15
   docker run -d --name redis -p 6379:6379 redis:7-alpine
   ```

2. **Set up environment variables and start services:**
   ```bash
   npm run dev:server &
   npm run dev:worker &
   npm run dev:frontend
   ```

## Project Structure

```
├── frontend/          # Next.js frontend application
├── server/           # NestJS backend API
├── worker/           # BullMQ worker for crawling
├── infra/            # Docker and deployment configs
└── docs/             # API documentation and guides
```

## API Documentation

The API is fully documented with OpenAPI/Swagger. Access it at:
- Development: http://localhost:3001/api
- Production: https://your-domain.com/api

### Key Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/crawl` - Start sitemap generation
- `GET /api/crawl/status/:jobId` - Get crawl progress
- `GET /api/sitemaps/:id` - Get sitemap metadata
- `GET /api/sitemaps/:id/download` - Download sitemap file

## Testing

```bash
# Run all tests
npm run test

# Run server tests only
npm run test:server

# Run frontend tests only
npm run test:frontend

# Run with coverage
npm run test:coverage
```

## Security Features

- **JWT Authentication**: Short-lived access tokens with refresh token rotation
- **Rate Limiting**: Per-IP and per-user quotas
- **SSRF Protection**: URL validation and private IP blocking
- **Input Validation**: Comprehensive request validation
- **HTTPS Enforcement**: Secure transport with HSTS headers
- **CORS Protection**: Restricted cross-origin requests

## Deployment

### Docker Production

```bash
# Build production images
docker-compose -f infra/docker-compose.prod.yml build

# Deploy
docker-compose -f infra/docker-compose.prod.yml up -d
```

### Environment Variables

Required environment variables for production:

```bash
# Database
DATABASE_URL=postgresql://user:password@host:5432/swiftsitemap

# Redis
REDIS_URL=redis://host:6379

# JWT
JWT_PRIVATE_KEY=your-private-key
JWT_PUBLIC_KEY=your-public-key

# Storage
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET=your-bucket-name
AWS_REGION=us-east-1

# App
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://your-domain.com
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details.
