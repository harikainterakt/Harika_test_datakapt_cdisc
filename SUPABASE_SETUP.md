# 🚀 Supabase Setup for Datakapt CDISC Platform

## Overview
Your Datakapt CDISC platform is now configured to use Supabase as the PostgreSQL database provider. This guide will walk you through the complete setup process.

## ✅ What I've Updated for You

### Database Configuration
- ✅ Updated `server/db.ts` to use standard PostgreSQL connection
- ✅ Added `pg` and `@types/pg` dependencies
- ✅ Removed Neon-specific dependencies
- ✅ Added SSL configuration for production

### Connection Details
- Uses standard PostgreSQL connection with SSL support
- Compatible with Supabase's connection pooling
- Supports both development and production environments

## 🔧 Supabase Setup Instructions

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Sign up/login with GitHub
3. Click "New Project"
4. Choose your organization
5. Enter project details:
   - **Name**: `datakapt-cdisc-platform`
   - **Database Password**: Choose a strong password
   - **Region**: Select closest to your users
6. Click "Create new project"

### 2. Get Database Connection String
1. In your Supabase project dashboard
2. Click "Connect" button in the top toolbar
3. Select "Connection string" tab
4. Choose "Transaction pooler" (recommended for production)
5. Copy the URI value
6. Replace `[YOUR-PASSWORD]` with your actual database password

**Example connection string:**
```
postgresql://postgres.xxxxxxxxxxxxxxxxxxxx:[YOUR-PASSWORD]@aws-0-us-west-1.pooler.supabase.com:6543/postgres
```

### 3. Environment Variables
Add these to your `.env` file and deployment environment:

```bash
# Supabase Database
DATABASE_URL=postgresql://postgres.xxxxxxxxxxxxxxxxxxxx:[YOUR-PASSWORD]@aws-0-us-west-1.pooler.supabase.com:6543/postgres

# Other required variables
ANTHROPIC_API_KEY=your-claude-api-key
SESSION_SECRET=your-super-secure-random-string-here-minimum-32-characters
NODE_ENV=development
```

### 4. Initialize Database Schema
Run the following commands to set up your database:

```bash
# Push schema to Supabase
npm run db:push

# Verify connection
npm run check
```

## 🔐 Security Best Practices

### Row Level Security (RLS)
Supabase provides built-in RLS. For production, consider:
- Enable RLS on sensitive tables
- Create policies for user access
- Use service role key for server-side operations

### Connection Pooling
- Use "Transaction pooler" for production
- Use "Session pooler" for development
- Connection limit: 100 concurrent connections

## 📊 Supabase Features Available

### Database
- PostgreSQL 15+ with extensions
- Real-time subscriptions
- Full-text search
- JSON/JSONB support

### Built-in Tools
- **Table Editor**: Visual database management
- **SQL Editor**: Run custom queries
- **Database Backups**: Automatic daily backups
- **Logs**: Real-time database logs

### Extensions Enabled
- `uuid-ossp` - UUID generation
- `pg_stat_statements` - Query statistics
- `pgcrypto` - Cryptographic functions

## 🌐 Deployment Integration

### Vercel with Supabase
Update your `vercel.json` and environment variables:

```json
{
  "env": {
    "DATABASE_URL": "@database-url",
    "ANTHROPIC_API_KEY": "@anthropic-api-key",
    "SESSION_SECRET": "@session-secret",
    "NODE_ENV": "production"
  }
}
```

### Environment Variables in Vercel
1. Go to Vercel project settings
2. Add environment variables:
   - `DATABASE_URL`: Your Supabase connection string
   - `ANTHROPIC_API_KEY`: Your Claude API key
   - `SESSION_SECRET`: Random 32+ character string

## 📈 Monitoring & Maintenance

### Database Monitoring
- Monitor connection usage in Supabase dashboard
- Set up alerts for high CPU/memory usage
- Review slow queries regularly

### Performance Optimization
- Use connection pooling for production
- Index frequently queried columns
- Monitor query performance

## 💰 Pricing Considerations

### Supabase Pro Plan ($25/month)
- 8GB database storage
- 250GB bandwidth
- 500,000 database requests
- 2GB file storage
- Priority support

### Usage Monitoring
- Database size: Monitor in dashboard
- API requests: Track in usage section
- Bandwidth: Monitor data transfer

## 🔗 Resources

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL with Drizzle ORM](https://orm.drizzle.team/docs/get-started-postgresql)
- [Supabase + Vercel Guide](https://supabase.com/docs/guides/getting-started/tutorials/with-vercel)

## 🚀 Next Steps

1. Create your Supabase project
2. Update your `.env` file with the connection string
3. Run `npm run db:push` to create tables
4. Test your application locally
5. Deploy to production with updated environment variables

Your Datakapt CDISC platform is now ready to use Supabase! 🎉