# 🎯 Production Deployment Guide - SwiftSitemap

Complete guide to deploying SwiftSitemap to production.

## Table of Contents
1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Setup](#environment-setup)
3. [Deployment Options](#deployment-options)
4. [Security Hardening](#security-hardening)
5. [Monitoring & Logging](#monitoring--logging)
6. [Backup & Recovery](#backup--recovery)
7. [Scaling Strategy](#scaling-strategy)

---

## Pre-Deployment Checklist

### Critical Fixes Required
Before deploying, ensure these issues are resolved:

- [x] **JWT Configuration Fixed** - HS256 algorithm configured
- [x] **Environment Files Created** - All .env.example files exist
- [x] **Worker Import Paths Fixed** - Correct directory references
- [ ] **Database Migrations Created** - Run `prisma migrate deploy`
- [ ] **All Tests Passing** - Unit, integration, and E2E tests
- [ ] **Security Audit Complete** - Fix all critical vulnerabilities
- [ ] **SSL Certificates Ready** - HTTPS configured
- [ ] **Monitoring Setup** - Error tracking and metrics
- [ ] **Backup Strategy Tested** - Database backups working

### Code Quality Checklist
- [ ] TypeScript strict mode enabled
- [ ] ESLint passing with no warnings
- [ ] Code coverage > 80%
- [ ] No hardcoded secrets
- [ ] All TODO comments addressed
- [ ] API documentation complete
- [ ] Error handling comprehensive

---

## Environment Setup

### 1. Production Environment Variables

#### Server (`server/.env`)
```bash
# Database - Use managed PostgreSQL
DATABASE_URL=postgresql://user:password@prod-db.region.rds.amazonaws.com:5432/swiftsitemap?sslmode=require

# Redis - Use managed Redis
REDIS_HOST=prod-redis.cache.amazonaws.com
REDIS_PORT=6379
REDIS_PASSWORD=your-strong-redis-password
REDIS_TLS=true

# JWT - Generate strong secrets
JWT_SECRET=<generate-with: openssl rand -base64 64>
JWT_ACCESS_TOKEN_EXPIRY=15m
JWT_REFRESH_TOKEN_EXPIRY=30d

# Application
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://yourdomain.com

# AWS S3 - Use IAM roles in production
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET=swiftsitemap-prod
AWS_REGION=us-east-1

# Rate Limiting
RATE_LIMIT_TTL=60000
RATE_LIMIT_MAX=100

# Logging
LOG_LEVEL=info

# Monitoring (Optional)
SENTRY_DSN=https://...@sentry.io/...
```

#### Frontend (`frontend/.env.production`)
```bash
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
NEXT_PUBLIC_WS_URL=https://api.yourdomain.com
NEXT_PUBLIC_ENV=production
```

#### Worker (`worker/.env`)
```bash
# Same as server, minus JWT and FRONTEND_URL
DATABASE_URL=postgresql://user:password@prod-db.region.rds.amazonaws.com:5432/swiftsitemap?sslmode=require
REDIS_HOST=prod-redis.cache.amazonaws.com
REDIS_PORT=6379
REDIS_PASSWORD=your-strong-redis-password
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET=swiftsitemap-prod
AWS_REGION=us-east-1
NODE_ENV=production
LOG_LEVEL=info
```

### 2. Generate Production Secrets

```bash
# JWT Secret (64 bytes, base64)
openssl rand -base64 64

# Redis Password
openssl rand -base64 32

# Database Password
openssl rand -base64 32 | tr -d "=+/" | cut -c1-25
```

---

## Deployment Options

### Option 1: AWS (Recommended)

**Architecture:**
- Frontend: Vercel or AWS Amplify
- Backend: AWS ECS Fargate
- Worker: AWS ECS Fargate (separate service)
- Database: AWS RDS PostgreSQL (Multi-AZ)
- Cache: AWS ElastiCache Redis
- Storage: AWS S3
- CDN: CloudFront

**Setup Steps:**

1. **Create RDS PostgreSQL Instance**
```bash
# Via AWS CLI
aws rds create-db-instance \
  --db-instance-identifier swiftsitemap-prod \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version 15.4 \
  --master-username postgres \
  --master-user-password <your-password> \
  --allocated-storage 20 \
  --multi-az \
  --backup-retention-period 7 \
  --storage-encrypted
```

2. **Create ElastiCache Redis**
```bash
aws elasticache create-cache-cluster \
  --cache-cluster-id swiftsitemap-redis \
  --cache-node-type cache.t3.micro \
  --engine redis \
  --num-cache-nodes 1 \
  --engine-version 7.0
```

3. **Create S3 Bucket**
```bash
aws s3api create-bucket \
  --bucket swiftsitemap-prod-sitemaps \
  --region us-east-1 \
  --acl private

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket swiftsitemap-prod-sitemaps \
  --versioning-configuration Status=Enabled

# Set lifecycle policy
aws s3api put-bucket-lifecycle-configuration \
  --bucket swiftsitemap-prod-sitemaps \
  --lifecycle-configuration file://s3-lifecycle.json
```

4. **Deploy Backend to ECS**
```bash
# Build and push Docker image
docker build -t swiftsitemap-server:latest ./server
docker tag swiftsitemap-server:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/swiftsitemap-server:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/swiftsitemap-server:latest

# Create ECS task definition and service via AWS Console or Terraform
```

5. **Deploy Frontend to Vercel**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd frontend
vercel --prod
```

**Estimated Monthly Cost:**
- RDS db.t3.micro: $15-20
- ElastiCache t3.micro: $15
- ECS Fargate (2 tasks): $30-40
- S3: $5-10
- CloudFront: $5-10
- **Total: ~$70-95/month** (scales with usage)

---

### Option 2: Railway (Easiest)

**Perfect for MVP/Startups**

1. **Create Railway Account:** https://railway.app

2. **Deploy via GitHub:**
   - Connect your GitHub repo
   - Railway auto-detects monorepo
   - Add PostgreSQL and Redis from marketplace

3. **Configure Environment Variables:**
   - Add all variables via Railway dashboard
   - Railway generates DATABASE_URL and REDIS_URL automatically

4. **Deploy:**
   ```bash
   # Railway CLI (optional)
   npm i -g @railway/cli
   railway login
   railway up
   ```

**Cost:** $5-20/month (starter plan), scales automatically

---

### Option 3: DigitalOcean App Platform

**Good Balance of Control and Simplicity**

1. **Create App from GitHub**
2. **Add PostgreSQL Managed Database**
3. **Add Redis Managed Database**
4. **Configure build commands:**
   - Server: `npm run build:server`
   - Frontend: `npm run build:frontend`
   - Worker: `npm run build:worker`

**Cost:** $12-30/month

---

### Option 4: Self-Hosted (VPS)

**For Maximum Control**

1. **Provision VPS (DigitalOcean, Vultr, Linode)**
   - Minimum: 2 vCPU, 4GB RAM
   - Recommended: 4 vCPU, 8GB RAM

2. **Install Docker & Docker Compose**
```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
sudo apt install docker-compose-plugin
```

3. **Deploy with Docker Compose**
```bash
# Copy production compose file
cp infra/docker-compose.prod.yml docker-compose.yml

# Edit environment variables
nano .env

# Deploy
docker-compose up -d

# Setup nginx reverse proxy
sudo apt install nginx
sudo nano /etc/nginx/sites-available/swiftsitemap
```

**nginx configuration:**
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

4. **Setup SSL with Let's Encrypt**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

**Cost:** $12-40/month (VPS) + $0 (Let's Encrypt)

---

## Security Hardening

### 1. Application Security

```typescript
// server/src/main.ts - Add security headers
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
  noSniff: true,
  xssFilter: true,
  frameguard: { action: 'deny' },
}));

// Global rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);
```

### 2. Database Security

```sql
-- Create read-only user for worker
CREATE USER worker_user WITH PASSWORD 'strong-password';
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO worker_user;
REVOKE DELETE ON ALL TABLES IN SCHEMA public FROM worker_user;

-- Enable row-level security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY user_isolation ON users USING (id = current_user_id());
```

### 3. Environment Security

```bash
# Use secrets manager (AWS)
aws secretsmanager create-secret \
  --name swiftsitemap/prod/jwt-secret \
  --secret-string "$(openssl rand -base64 64)"

# Retrieve in application
const secret = await secretsManager.getSecretValue({ SecretId: 'swiftsitemap/prod/jwt-secret' });
```

### 4. Network Security

- Enable VPC for AWS resources
- Use security groups to restrict access
- Enable CloudFlare proxy for DDoS protection
- Configure WAF rules

---

## Monitoring & Logging

### 1. Error Tracking (Sentry)

```bash
# Install
npm install --save @sentry/node @sentry/tracing

# server/src/main.ts
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
});
```

### 2. Application Monitoring (Datadog/New Relic)

```bash
# Install Datadog
npm install --save dd-trace

# server/src/main.ts
import tracer from 'dd-trace';
tracer.init({
  service: 'swiftsitemap-server',
  env: process.env.NODE_ENV,
});
```

### 3. Logging (Winston)

```bash
# Install
npm install --save winston

# Configure structured logging
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});
```

### 4. Health Checks

```typescript
// server/src/health/health.controller.ts
@Get('/health')
async healthCheck() {
  const dbHealth = await this.prisma.$queryRaw`SELECT 1`;
  const redisHealth = await this.redis.ping();
  
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      database: dbHealth ? 'up' : 'down',
      redis: redisHealth === 'PONG' ? 'up' : 'down',
    },
  };
}
```

---

## Backup & Recovery

### 1. Database Backups

```bash
# Automated daily backups
0 2 * * * pg_dump -h $DB_HOST -U $DB_USER $DB_NAME | gzip > /backups/swiftsitemap-$(date +\%Y\%m\%d).sql.gz

# Upload to S3
0 3 * * * aws s3 cp /backups/swiftsitemap-$(date +\%Y\%m\%d).sql.gz s3://swiftsitemap-backups/
```

### 2. Recovery Procedure

```bash
# Download latest backup
aws s3 cp s3://swiftsitemap-backups/swiftsitemap-20251118.sql.gz .

# Restore
gunzip swiftsitemap-20251118.sql.gz
psql -h $DB_HOST -U $DB_USER -d $DB_NAME < swiftsitemap-20251118.sql
```

### 3. Disaster Recovery Plan

1. Database: Point-in-time recovery (AWS RDS automated backups)
2. Application: Blue-green deployment with instant rollback
3. Files: S3 versioning enabled for sitemaps
4. RTO: < 1 hour
5. RPO: < 15 minutes

---

## Scaling Strategy

### Horizontal Scaling

**Worker Scaling:**
```yaml
# ECS Auto Scaling
resources:
  - type: AWS::ApplicationAutoScaling::ScalableTarget
    properties:
      MinCapacity: 1
      MaxCapacity: 10
      ScalableDimension: ecs:service:DesiredCount
```

**Backend Scaling:**
- Load balancer: AWS ALB or nginx
- Multiple API instances
- Sticky sessions for WebSocket

### Vertical Scaling Thresholds

| Metric | Scale Up If | Scale Down If |
|--------|-------------|---------------|
| CPU | > 70% for 5min | < 30% for 15min |
| Memory | > 80% for 5min | < 40% for 15min |
| Queue Depth | > 100 jobs | < 10 jobs |

### Database Scaling

1. **Read Replicas** for analytics queries
2. **Connection Pooling** (PgBouncer)
3. **Partitioning** for large tables (sitemaps by date)

---

## Post-Deployment Checklist

- [ ] SSL certificate valid and auto-renewing
- [ ] All health checks passing
- [ ] Monitoring dashboards configured
- [ ] Error alerts setup (email/Slack)
- [ ] Backup job running successfully
- [ ] DNS configured correctly
- [ ] CDN caching working
- [ ] Rate limiting tested
- [ ] Load testing completed
- [ ] Security scan passed (OWASP ZAP)
- [ ] Documentation updated
- [ ] Team trained on deployment process

---

**Deployment Time:** 2-4 hours (AWS) | 30 minutes (Railway)  
**Recommended:** Start with Railway, migrate to AWS when scaling  
**Last Updated:** November 18, 2025
