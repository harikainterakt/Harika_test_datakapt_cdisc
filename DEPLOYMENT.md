# Vercel Deployment Guide for Datakapt CDISC Platform

## 🚀 Quick Deployment Steps

### 1. Prerequisites
- Vercel account (free tier available)
- GitHub repository with your code
- Vercel CLI installed: `npm i -g vercel`

### 2. Required Vercel Services
You'll need to enable these in your Vercel dashboard:

#### A. Vercel Postgres (Database)
- Go to Storage tab in Vercel dashboard
- Create new Postgres database
- Copy the `DATABASE_URL` connection string

#### B. Vercel KV (Redis - for sessions)
- Go to Storage tab in Vercel dashboard
- Create new KV store
- Copy `KV_URL` and `KV_REST_API_TOKEN`

#### C. Vercel Blob (File Storage)
- Go to Storage tab in Vercel dashboard
- Create new Blob store
- Copy `BLOB_READ_WRITE_TOKEN`

### 3. Environment Variables Setup
In your Vercel project settings, add these environment variables:

```
DATABASE_URL=postgres://your-db-connection-string
SESSION_SECRET=your-secure-random-string-here
KV_URL=redis://your-kv-connection-string
KV_REST_API_TOKEN=your-kv-token
BLOB_READ_WRITE_TOKEN=your-blob-token
NODE_ENV=production
```

### 4. Deploy Commands
```bash
# Connect to Vercel
vercel login

# Deploy
vercel --prod
```

## 📁 Project Structure for Vercel

```
your-project/
├── vercel.json           # Vercel configuration
├── server/
│   ├── index.ts         # Your Express server
│   └── vercel-adapter.ts # Vercel adapter
├── client/
│   └── (React app files)
├── .env.example         # Environment variables template
└── DEPLOYMENT.md        # This file
```

## 🔧 Configuration Files

### vercel.json
Already created in your project root. This handles:
- Build configuration
- API routes mapping
- Static file serving
- Function settings

### Environment Variables
Use `.env.example` as a template for setting up your environment variables in Vercel dashboard.

## 🗄️ Database Migration

After deployment, your database will be automatically set up because:
1. The `drizzle-kit push` command runs after install
2. Your existing schema in `shared/schema.ts` will be applied
3. All tables will be created automatically

## 💾 File Storage

Replace your current file upload system with Vercel Blob:

```typescript
// In your file upload handler
import { put } from '@vercel/blob';

const blob = await put(filename, file, {
  access: 'public',
  token: process.env.BLOB_READ_WRITE_TOKEN,
});
```

## 🔒 Session Management

Update your session store to use Vercel KV:

```typescript
// In server/index.ts
import { createClient } from '@vercel/kv';

const kv = createClient({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
});
```

## 🌐 Custom Domain (Optional)

1. Go to your Vercel project settings
2. Add your custom domain
3. Update DNS records as instructed
4. SSL certificate is automatically provided

## 📊 Monitoring

Vercel provides built-in monitoring for:
- Function execution times
- Error rates
- Database queries
- Storage usage

## 💰 Cost Estimation

**Vercel Pro Plan ($20/month):**
- Unlimited deployments
- 1TB bandwidth
- Advanced monitoring

**Additional Services:**
- Postgres: ~$0.50/GB storage
- KV: ~$0.30/100K operations
- Blob: ~$0.15/GB storage

**Total estimated cost: $25-50/month for production**

## 🚨 Production Checklist

- [ ] All environment variables set in Vercel dashboard
- [ ] Database connected and migrated
- [ ] KV store configured for sessions
- [ ] Blob storage set up for file uploads
- [ ] Custom domain configured (if needed)
- [ ] SSL certificate active
- [ ] Monitoring enabled

## 🔄 CI/CD Pipeline

Every push to your main branch will:
1. Automatically trigger a new deployment
2. Run build process
3. Deploy to production
4. Update database schema if needed

## 📞 Support

- Vercel Documentation: https://vercel.com/docs
- Vercel Discord: https://discord.gg/vercel
- GitHub Issues: For project-specific problems