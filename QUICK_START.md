# 🚀 Quick Start Guide - SwiftSitemap

This guide will get you from zero to running application in 15 minutes.

## Prerequisites

Before starting, ensure you have:
- ✅ Node.js 18+ installed
- ✅ Docker Desktop installed and running
- ✅ Git installed

## Step-by-Step Setup

### 1. Clone and Install (2 minutes)

```bash
# Clone the repository
git clone <your-repo-url>
cd sitemap-generator

# Install dependencies for all workspaces
npm install
```

### 2. Setup Environment Variables (3 minutes)

```bash
# Server environment
cp server/.env.example server/.env

# Frontend environment  
cp frontend/.env.local.example frontend/.env.local

# Worker environment
cp worker/.env.example worker/.env
```

**Edit `server/.env` with these critical values:**

```bash
# Change these values:
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long-change-this
DATABASE_URL=postgresql://postgres:password@localhost:5432/swiftsitemap

# For S3/R2 (you can use test values for now):
AWS_ACCESS_KEY_ID=test-access-key
AWS_SECRET_ACCESS_KEY=test-secret-key
AWS_S3_BUCKET=swiftsitemap-dev
```

**`frontend/.env.local`** is ready to use (points to localhost:3001)

**`worker/.env`** should match server database credentials

### 3. Start Infrastructure (2 minutes)

```bash
# Start PostgreSQL and Redis with Docker
npm run docker:up

# Wait for containers to be healthy (check with):
docker ps
```

You should see:
- ✅ swiftsitemap-postgres (healthy)
- ✅ swiftsitemap-redis (healthy)

### 4. Initialize Database (2 minutes)

```bash
# Navigate to server
cd server

# Generate Prisma client
npm run prisma:generate

# Create database migrations
npm run prisma:migrate:dev --name init

# (Optional) Seed sample data
npm run prisma:seed

# Go back to root
cd ..
```

### 5. Start All Services (1 minute)

**Option A: Run everything together (recommended for development)**

```bash
# From project root - starts server, worker, and frontend
npm run dev
```

This runs:
- 🔹 Backend API: http://localhost:3001
- 🔹 Frontend: http://localhost:3000
- 🔹 Worker: background process

**Option B: Run services separately (for debugging)**

```bash
# Terminal 1: Backend API
npm run dev:server

# Terminal 2: Frontend
npm run dev:frontend

# Terminal 3: Worker
npm run dev:worker
```

### 6. Verify Everything Works (5 minutes)

1. **Check Backend API:**
   - Visit: http://localhost:3001/api
   - You should see Swagger API documentation

2. **Check Frontend:**
   - Visit: http://localhost:3000
   - You should see the landing page

3. **Test Sitemap Generation:**
   - Enter a URL: `https://example.com`
   - Click "Generate"
   - You should be redirected to progress page
   - Watch real-time progress updates

4. **Check Database:**
   ```bash
   cd server
   npm run prisma:studio
   ```
   - Opens GUI at http://localhost:5555
   - You can view all database records

## 🎯 What's Running

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:3000 | Next.js web app |
| Backend API | http://localhost:3001 | NestJS REST API |
| API Docs | http://localhost:3001/api | Swagger documentation |
| Prisma Studio | http://localhost:5555 | Database GUI |
| PostgreSQL | localhost:5432 | Main database |
| Redis | localhost:6379 | Queue & cache |
| Worker | (background) | Processes crawl jobs |

## 🔧 Common Issues & Solutions

### Issue: "Port 3000 already in use"
```bash
# Find and kill the process
# Windows PowerShell:
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process

# Mac/Linux:
lsof -ti:3000 | xargs kill -9
```

### Issue: "Cannot connect to database"
```bash
# Check if PostgreSQL container is running
docker ps | grep postgres

# If not running, restart containers
npm run docker:down
npm run docker:up

# Check logs
docker logs swiftsitemap-postgres
```

### Issue: "Prisma Client not generated"
```bash
cd server
npm run prisma:generate
cd ..
```

### Issue: "Redis connection failed"
```bash
# Check if Redis is running
docker ps | grep redis

# Test Redis connection
docker exec -it swiftsitemap-redis redis-cli ping
# Should return: PONG
```

### Issue: "JWT_SECRET undefined"
- Make sure you copied `.env.example` to `.env`
- Make sure `JWT_SECRET` is set in `server/.env`

## 📝 Next Steps

Now that everything is running:

1. **Read the full analysis:** See `ANALYSIS_AND_FIXES.md` for complete details
2. **Check the API:** Explore http://localhost:3001/api
3. **Run tests:**
   ```bash
   npm run test
   ```
4. **Build for production:**
   ```bash
   npm run build
   ```

## 🐛 Development Tips

### Hot Reload
All services support hot reload - just save your files and they'll automatically restart.

### Viewing Logs
```bash
# All services
npm run docker:logs

# Specific service
docker logs swiftsitemap-server -f
docker logs swiftsitemap-worker -f
```

### Database Changes
```bash
# After modifying prisma/schema.prisma:
cd server
npm run prisma:migrate:dev --name your_migration_name
npm run prisma:generate
```

### Reset Everything
```bash
# Stop all services
npm run docker:down

# Remove all data (WARNING: Deletes database!)
docker volume rm sitemap-generator_postgres_data
docker volume rm sitemap-generator_redis_data

# Start fresh
npm run docker:up
cd server && npm run prisma:migrate:dev --name init
```

## 🎓 Learning Resources

- **NestJS Docs:** https://docs.nestjs.com
- **Next.js Docs:** https://nextjs.org/docs
- **Prisma Docs:** https://www.prisma.io/docs
- **BullMQ Docs:** https://docs.bullmq.io

## 🆘 Getting Help

If you're stuck:
1. Check `ANALYSIS_AND_FIXES.md` for known issues
2. Check Docker container logs
3. Verify all environment variables are set
4. Make sure Docker Desktop is running
5. Try the "Reset Everything" steps above

---

**Setup Time:** ~15 minutes  
**Last Updated:** November 18, 2025
