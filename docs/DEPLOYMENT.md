# Deployment Guide

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Vercel    │────▶│   Render    │────▶│ MongoDB     │
│  (Frontend) │     │  (Backend)  │     │   Atlas     │
└─────────────┘     └─────────────┘     └─────────────┘
                           │
                    ┌──────┴──────┐
                    │ Cloudinary  │
                    │   (Images)  │
                    └─────────────┘
```

## 1. MongoDB Atlas Setup

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a database user with read/write permissions
3. Whitelist IP `0.0.0.0/0` (or Render's IP range)
4. Copy connection string: `mongodb+srv://user:pass@cluster.mongodb.net/smart-real-estate`

## 2. Cloudinary Setup

1. Create account at [cloudinary.com](https://cloudinary.com)
2. Copy Cloud Name, API Key, and API Secret from dashboard

## 3. Backend Deployment (Render)

1. Push code to GitHub
2. Create new **Web Service** on [render.com](https://render.com)
3. Connect repository, set root directory to `backend`
4. Configure:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node

5. Set environment variables:
```
NODE_ENV=production
PORT=10000
MONGODB_URI=mongodb+srv://...
JWT_ACCESS_SECRET=<generate-strong-secret>
JWT_REFRESH_SECRET=<generate-strong-secret>
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
CLIENT_URL=https://your-app.vercel.app
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
```

6. Deploy and note the URL: `https://your-api.onrender.com`

7. Run seed (one-time via Render shell):
```bash
npm run seed
```

## 4. Frontend Deployment (Vercel)

1. Import project on [vercel.com](https://vercel.com)
2. Set root directory to `frontend`
3. Framework preset: **Vite**
4. Set environment variable:
```
VITE_API_URL=https://your-api.onrender.com/api
```

5. Deploy — Vercel auto-detects `vercel.json` for SPA routing

## 5. Post-Deployment Checklist

- [ ] Verify `/api/health` returns OK
- [ ] Test login with seeded admin account
- [ ] Test property creation with image upload
- [ ] Confirm CORS allows Vercel domain
- [ ] Verify refresh token flow works cross-origin
- [ ] Test email notifications (if SMTP configured)
- [ ] Enable HTTPS on both services (automatic on Vercel/Render)

## 6. Production Best Practices

### Security
- Use strong, unique JWT secrets (32+ characters)
- Never commit `.env` files
- Enable MongoDB Atlas encryption at rest
- Set `NODE_ENV=production`

### Performance
- MongoDB indexes on frequently queried fields
- Cloudinary auto-optimization for images
- Vercel edge caching for static assets
- Rate limiting already configured (100 req/15min)

### Monitoring
- Render health checks on `/api/health`
- MongoDB Atlas monitoring dashboard
- Cloudinary usage analytics

## Local Development with Production Services

```bash
# Backend
cd backend && cp .env.example .env && npm run dev

# Frontend
cd frontend && cp .env.example .env && npm run dev
```

Frontend proxies `/api` to `localhost:5000` via Vite config for local development.

## Folder Structure Reference

See [README.md](../README.md) for complete project structure.
