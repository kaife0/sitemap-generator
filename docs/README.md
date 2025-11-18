# SwiftSitemap - Production-Ready Sitemap Generator

A comprehensive web application for generating XML sitemaps from website URLs, built with modern technologies and security best practices.

## 🚀 Features

- **Lightning Fast**: Generate sitemaps in seconds using optimized crawling
- **SEO Optimized**: Perfect XML sitemaps ready for search engines
- **Google Search Console Ready**: Direct submission to Google Search Console
- **Multiple Formats**: XML, HTML, and JSON sitemap formats
- **Real-time Progress**: Live updates during crawling process via WebSocket
- **Secure**: JWT authentication, rate limiting, and SSRF protection
- **Scalable**: Built with microservices architecture and Docker

## 🏗️ Architecture

### Frontend (Next.js)
- **Framework**: Next.js 14 with TypeScript
- **Styling**: Tailwind CSS with custom components
- **State Management**: React Query for server state
- **Real-time**: Socket.IO client for live updates
- **Animations**: Framer Motion for smooth transitions

### Backend (NestJS)
- **Framework**: NestJS with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Queue**: Redis + BullMQ for background jobs
- **Authentication**: JWT with refresh token rotation
- **Documentation**: Swagger/OpenAPI integration
- **Security**: Helmet, CORS, rate limiting, SSRF protection

### Worker Service
- **Crawling**: Cheerio for fast HTML parsing
- **Fallback**: Playwright for JavaScript-heavy sites (feature-flagged)
- **Storage**: AWS S3/Cloudflare R2 for file storage
- **Processing**: Background job processing with BullMQ

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **CI/CD**: GitHub Actions
- **Monitoring**: Structured logging and error tracking
- **Security**: HTTPS enforcement, input validation

## 🛠️ Tech Stack

### Frontend
- Next.js 14 (TypeScript)
- Tailwind CSS
- React Query (@tanstack/react-query)
- Socket.IO Client
- Framer Motion
- React Syntax Highlighter
- React Hot Toast

### Backend
- NestJS (TypeScript)
- Prisma ORM + PostgreSQL
- Redis + BullMQ
- Socket.IO
- JWT Authentication
- AWS SDK (S3)
- Swagger/OpenAPI

### DevOps
- Docker & Docker Compose
- GitHub Actions CI/CD
- PostgreSQL 15
- Redis 7

## 📦 Installation & Setup

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- Git

### Quick Start

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd sitemap-generator
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp server/env.example server/.env
   cp frontend/.env.example frontend/.env.local
   ```

4. **Start services with Docker:**
   ```bash
   npm run docker:up
   ```

5. **Run database migrations:**
   ```bash
   cd server
   npm run prisma:migrate:dev
   ```

6. **Start development servers:**
   ```bash
   npm run dev
   ```

7. **Access the application:**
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

## 🔧 Configuration

### Environment Variables

#### Server (.env)
```bash
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/swiftsitemap"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-in-production"

# AWS S3 / Cloudflare R2
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
AWS_S3_BUCKET="swiftsitemap"
AWS_REGION="us-east-1"

# App Configuration
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000
```

#### Frontend (.env.local)
```bash
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## 🧪 Testing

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

## 🚀 Deployment

### Docker Production

```bash
# Build production images
docker-compose -f infra/docker-compose.prod.yml build

# Deploy
docker-compose -f infra/docker-compose.prod.yml up -d
```

### Environment Variables for Production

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

## 🔒 Security Features

- **JWT Authentication**: Short-lived access tokens (10 minutes) with refresh token rotation
- **Rate Limiting**: Per-IP and per-user quotas with configurable limits
- **SSRF Protection**: URL validation and private IP blocking
- **Input Validation**: Comprehensive request validation using class-validator
- **HTTPS Enforcement**: Secure transport with HSTS headers
- **CORS Protection**: Restricted cross-origin requests
- **Security Headers**: Helmet.js for security headers
- **Token Reuse Detection**: Automatic session revocation on token reuse

## 📊 API Documentation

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

## 🔄 WebSocket Events

Real-time updates via Socket.IO:

- `subscribe` - Subscribe to job updates
- `progress` - Job progress updates
- `complete` - Job completion
- `error` - Job errors

## 📈 Monitoring & Logging

- **Structured Logging**: JSON-formatted logs with correlation IDs
- **Error Tracking**: Comprehensive error handling and reporting
- **Health Checks**: Built-in health check endpoints
- **Metrics**: Request timing and performance metrics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write comprehensive tests
- Update documentation
- Follow conventional commit messages
- Ensure all tests pass before submitting PR

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the [API Documentation](docs/api.md)
- Review the [troubleshooting guide](docs/troubleshooting.md)

## 🗺️ Roadmap

- [ ] Google Search Console integration
- [ ] Visual sitemap representation
- [ ] Advanced crawl options
- [ ] Sitemap scheduling
- [ ] Multi-language support
- [ ] API rate limiting dashboard
- [ ] Advanced analytics
- [ ] Mobile app

---

Built with ❤️ by the SwiftSitemap team
