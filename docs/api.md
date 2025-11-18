# SwiftSitemap API Documentation

## Overview

SwiftSitemap is a production-ready web application for generating XML sitemaps from website URLs. This API provides endpoints for authentication, crawling, and sitemap management.

## Base URL

- Development: `http://localhost:3001/api`
- Production: `https://your-domain.com/api`

## Authentication

The API uses JWT (JSON Web Tokens) for authentication with refresh token rotation for enhanced security.

### Authentication Flow

1. **Register** - Create a new user account
2. **Login** - Get access token and refresh token
3. **Refresh** - Get new access token using refresh token
4. **Logout** - Revoke refresh token

## Endpoints

### Authentication

#### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### POST /auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "accessToken": "jwt-access-token",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Note:** Refresh token is set as HttpOnly cookie.

#### POST /auth/refresh
Refresh access token using refresh token.

**Request Body (optional if using cookie):**
```json
{
  "refreshToken": "refresh-token-uuid"
}
```

**Response:**
```json
{
  "accessToken": "new-jwt-access-token"
}
```

#### POST /auth/logout
Logout and revoke refresh token.

**Headers:** `Authorization: Bearer <access-token>`

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

### Crawling

#### POST /crawl
Start a new crawl job (public endpoint).

**Request Body:**
```json
{
  "url": "https://example.com",
  "options": {
    "maxDepth": 3,
    "maxPages": 1000,
    "respectRobotsTxt": true,
    "excludePatterns": ["/admin", "/api"],
    "includePatterns": [],
    "userAgent": "SwiftSitemap/1.0",
    "delay": 1000,
    "timeout": 30000,
    "usePlaywright": false
  }
}
```

**Response:**
```json
{
  "jobId": "job-uuid",
  "sitemapId": "sitemap-uuid",
  "status": "PENDING",
  "message": "Crawl job started successfully"
}
```

#### POST /crawl/authenticated
Start a new crawl job (authenticated endpoint).

**Headers:** `Authorization: Bearer <access-token>`

**Request Body:** Same as `/crawl`

#### GET /crawl/status/:jobId
Get crawl job status.

**Response:**
```json
{
  "jobId": "job-uuid",
  "status": "PROCESSING",
  "progress": 45,
  "pagesFound": 23,
  "elapsed": 15000,
  "logs": "Crawling page 23 of 50...",
  "sitemapId": "sitemap-uuid"
}
```

### Sitemaps

#### GET /sitemaps/:id
Get sitemap metadata.

**Response:**
```json
{
  "id": "sitemap-uuid",
  "url": "https://example.com",
  "pagesCount": 150,
  "status": "COMPLETED",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "finishedAt": "2024-01-01T00:05:00.000Z",
  "options": {
    "maxDepth": 3,
    "maxPages": 1000
  },
  "progress": 100,
  "jobStatus": "COMPLETED"
}
```

#### GET /sitemaps/:id/download
Get signed download URL for sitemap file.

**Response:**
```json
{
  "downloadUrl": "https://s3.amazonaws.com/bucket/sitemap.xml?signature=..."
}
```

#### GET /sitemaps/:id/xml
Get raw XML content of sitemap.

**Response:** Raw XML content

#### POST /sitemaps/:id/submit-google
Submit sitemap to Google Search Console (authenticated).

**Headers:** `Authorization: Bearer <access-token>`

**Response:**
```json
{
  "success": true,
  "message": "Sitemap submitted successfully"
}
```

## WebSocket Events

Connect to `/jobs` namespace for real-time updates.

### Events

#### subscribe
Subscribe to job updates.

**Payload:**
```json
{
  "jobId": "job-uuid"
}
```

#### progress
Job progress update.

**Payload:**
```json
{
  "jobId": "job-uuid",
  "progress": 45,
  "status": "PROCESSING",
  "data": {
    "pagesFound": 23
  },
  "timestamp": "2024-01-01T00:02:30.000Z"
}
```

#### complete
Job completion.

**Payload:**
```json
{
  "jobId": "job-uuid",
  "sitemapId": "sitemap-uuid",
  "downloadUrl": "https://s3.amazonaws.com/bucket/sitemap.xml?signature=...",
  "timestamp": "2024-01-01T00:05:00.000Z"
}
```

#### error
Job error.

**Payload:**
```json
{
  "jobId": "job-uuid",
  "error": "Failed to crawl website",
  "timestamp": "2024-01-01T00:03:00.000Z"
}
```

## Error Responses

All endpoints return appropriate HTTP status codes and error messages:

```json
{
  "statusCode": 400,
  "message": "Invalid URL format",
  "error": "Bad Request"
}
```

## Rate Limiting

- Unauthenticated users: 10 requests per minute
- Authenticated users: 100 requests per minute

## Security Features

- JWT with short-lived access tokens (10 minutes)
- Refresh token rotation and reuse detection
- SSRF protection (blocks private IPs)
- Rate limiting per IP and user
- HTTPS enforcement
- CORS protection
- Input validation and sanitization

## Example Usage

### Generate a Sitemap

```bash
# Start crawl
curl -X POST http://localhost:3001/api/crawl \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com"}'

# Check status
curl http://localhost:3001/api/crawl/status/job-uuid

# Get download URL
curl http://localhost:3001/api/sitemaps/sitemap-uuid/download
```

### WebSocket Connection

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3001/jobs');

socket.emit('subscribe', { jobId: 'job-uuid' });

socket.on('progress', (data) => {
  console.log('Progress:', data.progress);
});

socket.on('complete', (data) => {
  console.log('Completed:', data.sitemapId);
});
```
