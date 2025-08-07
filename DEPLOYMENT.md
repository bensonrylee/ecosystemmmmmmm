# ECOSYSTEM Platform - Cloud Run Deployment Guide

## Production URL
🌐 **https://ecosystem-173281510199.northamerica-northeast2.run.app**

## Prerequisites

1. Google Cloud SDK installed and configured
2. Docker installed
3. Access to the GCP project: `ecosystem-173281510199`
4. All environment variables and secrets configured

## Quick Deploy

```bash
# Using Cloud Build (recommended)
gcloud builds submit --config cloudbuild.yaml

# Or using the deploy script
./scripts/deploy.sh production
```

## First-Time Setup

### 1. Configure Secrets

Run the setup script to configure all secrets in Google Cloud Secret Manager:

```bash
./scripts/setup-secrets.sh
```

You'll need:
- Clerk Secret Key & Webhook Secret
- Supabase Service Role Key  
- Stripe Secret Key & Webhook Secret
- Firebase Service Account JSON

### 2. Update Environment Variables

Edit `.env.production` with your public keys:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
NEXT_PUBLIC_SUPABASE_URL=https://....supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

### 3. Configure Webhooks

#### Clerk Webhook
1. Go to Clerk Dashboard > Webhooks
2. Add endpoint: `https://ecosystem-173281510199.northamerica-northeast2.run.app/api/auth/clerk-webhook`
3. Select events: `user.created`, `user.updated`, `user.deleted`

#### Stripe Webhook
1. Go to Stripe Dashboard > Webhooks
2. Add endpoint: `https://ecosystem-173281510199.northamerica-northeast2.run.app/api/stripe/webhook`
3. Select all `checkout.session` and `payment_intent` events

## Build Configuration

The platform uses:
- **Node.js 20** Alpine Linux base image
- **Next.js 15** with standalone output
- **1GB RAM**, 1 CPU allocated
- Auto-scaling: 0-100 instances
- Port 8080

## Monitoring

### View Logs
```bash
gcloud run services logs read ecosystem --region northamerica-northeast2
```

### Check Service Status
```bash
gcloud run services describe ecosystem --region northamerica-northeast2
```

### View Metrics
```bash
gcloud monitoring dashboards list --project=ecosystem-173281510199
```

## Rollback

To rollback to a previous revision:

```bash
# List revisions
gcloud run revisions list --service ecosystem --region northamerica-northeast2

# Rollback to specific revision
gcloud run services update-traffic ecosystem \
  --to-revisions=ecosystem-00001-abc=100 \
  --region northamerica-northeast2
```

## Custom Domain Setup

To add a custom domain:

```bash
gcloud run domain-mappings create \
  --service ecosystem \
  --domain yourdomain.com \
  --region northamerica-northeast2
```

## Security Notes

⚠️ **Important Security Configurations:**

1. All secrets are stored in Google Cloud Secret Manager
2. Service runs as non-root user (uid 1001)
3. Webhook endpoints verify signatures
4. CORS configured for production domain only
5. Rate limiting enabled on API routes

## Troubleshooting

### Build Fails
```bash
# Check build logs
gcloud builds log <BUILD_ID>
```

### Service Won't Start
```bash
# Check runtime logs
gcloud run services logs read ecosystem --region northamerica-northeast2 --limit 50
```

### Database Connection Issues
- Verify Supabase service key in Secret Manager
- Check if Supabase project is active
- Verify connection pooling settings

### Authentication Issues
- Verify Clerk keys in Secret Manager
- Check webhook signature verification
- Ensure Clerk dashboard URLs match production

## Support

For deployment issues, check:
1. Cloud Run logs in GCP Console
2. Cloud Build history
3. Secret Manager configurations
4. Service health metrics