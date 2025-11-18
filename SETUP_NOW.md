# 🚀 Quick Setup - Getting Started

## Critical: Docker Desktop Required

**You need to start Docker Desktop first!**

1. Open Docker Desktop (find it in your Start menu)
2. Wait for it to fully start (whale icon should be solid, not animated)
3. Then come back and run: `npm run docker:up`

## Alternative: Skip Docker (Harder Setup)

If you don't want to use Docker, you'll need to manually install:
- PostgreSQL 15
- Redis 7

This is more complex and not recommended for beginners.

## After Docker is Running

```powershell
# 1. Verify Docker is running
docker ps

# 2. Start infrastructure
npm run docker:up

# 3. Wait 30 seconds, then initialize database
cd server
npm run prisma:generate
npm run prisma:migrate:dev --name init
cd ..

# 4. Start all services
npm run dev
```

## What You Get

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Docs: http://localhost:3001/api

## Next Steps

1. Visit http://localhost:3000
2. Click "Sign Up" to create an account
3. Log in
4. Generate your first sitemap!

## Troubleshooting

**"Docker not found"** → Install Docker Desktop from docker.com
**"Port already in use"** → Kill the process or restart your computer
**"Can't connect to database"** → Make sure Docker containers are running (docker ps)
