# ⚠️ Stripe Production Setup Guide

## 🔴 IMPORTANT: Live Mode Detected

You've provided a **LIVE** Stripe publishable key. This means you're ready to process real payments. Follow this guide carefully to ensure secure production deployment.

## 🔐 Security First

### Critical Security Rules:
1. **NEVER commit `.env` files to git** - Already in `.gitignore` ✅
2. **NEVER expose secret keys in client code**
3. **ALWAYS use environment variables in production**
4. **ALWAYS verify webhook signatures**

## 📋 Production Keys Setup

### Your Live Publishable Key:
```
pk_live_51RnmHHAtcuskq3MV6HNbD9fGENKzz5BS0tDRanbftRKGYPyATDoblO1jJzU53S9VQB1GG6c2u5j8vV8oygs9iAoE00EJC7wfXA
```

### What You Still Need:

1. **Live Secret Key** (starts with `sk_live_`)
   - Find it in [Stripe Dashboard → API Keys](https://dashboard.stripe.com/apikeys)
   - Keep it SECRET - never share or commit it

2. **Live Webhook Signing Secret** (starts with `whsec_`)
   - Create a production webhook endpoint in Stripe Dashboard
   - Use your production URL: `https://yourdomain.com/api/stripe/webhooks`

## 🚀 Production Deployment Steps

### 1. Set Environment Variables in Your Hosting Platform

#### For Vercel:
```bash
# Install Vercel CLI if not already installed
npm i -g vercel

# Set production environment variables
vercel env add NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY production
vercel env add STRIPE_SECRET_KEY production
vercel env add STRIPE_WEBHOOK_SECRET production
```

#### For Other Platforms:
Add these environment variables in your platform's dashboard:
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` = Your live publishable key
- `STRIPE_SECRET_KEY` = Your live secret key (keep this secret!)
- `STRIPE_WEBHOOK_SECRET` = Your production webhook secret

### 2. Create Production Webhook in Stripe

1. Go to [Stripe Dashboard → Webhooks](https://dashboard.stripe.com/webhooks)
2. Click "Add endpoint"
3. Enter your production URL: `https://yourdomain.com/api/stripe/webhooks`
4. Select these events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `charge.succeeded`
   - `charge.failed`
   - `charge.refunded`
   - `account.updated`
   - `transfer.created`
   - `payout.paid`
   - `payout.failed`
5. Save and copy the signing secret

### 3. Update Production Environment

Update your production environment variables with the webhook secret from step 2.

## 🧪 Testing Production Setup

### Before Going Live:

1. **Test with small amounts first**
   ```javascript
   // Start with $1 test transactions
   const testAmount = 100; // $1.00 in cents
   ```

2. **Verify webhook is receiving events**
   - Make a test payment
   - Check Stripe Dashboard → Webhooks → Recent deliveries
   - Confirm 200 OK responses

3. **Test refund flow**
   - Process a small payment
   - Issue a refund
   - Verify webhook handles it correctly

4. **Check Connect accounts** (for providers)
   - Ensure onboarding works
   - Test payouts to connected accounts

## 📊 Production Monitoring

### Set Up Monitoring:

1. **Stripe Dashboard Alerts**
   - Set up email alerts for failed payments
   - Monitor dispute rates
   - Track webhook failures

2. **Application Monitoring**
   ```javascript
   // Add to your webhook handler
   if (process.env.NODE_ENV === 'production') {
     // Log to monitoring service (Sentry, DataDog, etc.)
     monitoringService.logEvent('stripe.webhook', {
       event: event.type,
       success: true,
       livemode: true
     });
   }
   ```

3. **Database Backups**
   - Regular backups of payment records
   - Store critical transaction data

## 🛡️ Production Security Checklist

- [ ] Live secret key stored securely (never in code)
- [ ] Webhook signature verification enabled
- [ ] HTTPS enforced on all endpoints
- [ ] Rate limiting implemented
- [ ] Error handling doesn't expose sensitive data
- [ ] Logging configured (but not logging sensitive data)
- [ ] PCI compliance maintained
- [ ] Regular security audits scheduled

## 💰 Going Live Checklist

### Business Requirements:
- [ ] Business verified in Stripe Dashboard
- [ ] Bank account connected for payouts
- [ ] Tax information submitted
- [ ] Terms of Service and Privacy Policy updated
- [ ] Refund policy clearly stated

### Technical Requirements:
- [ ] Production keys configured
- [ ] Webhook endpoint live and tested
- [ ] Error handling comprehensive
- [ ] Monitoring and alerting set up
- [ ] Database backups configured
- [ ] SSL certificate valid

### Legal & Compliance:
- [ ] PCI compliance confirmed
- [ ] Data protection compliance (GDPR, etc.)
- [ ] Terms include Stripe as payment processor
- [ ] Dispute handling process defined

## 🚨 Emergency Procedures

### If You Suspect Compromised Keys:
1. **Immediately roll your keys** in Stripe Dashboard
2. Update all environment variables
3. Check recent transactions for fraud
4. Review webhook logs for suspicious activity

### Production Issues:
- **Payments failing**: Check Stripe status page
- **Webhooks failing**: Verify endpoint URL and signature
- **High decline rate**: Review Radar rules and customer data

## 📞 Support Resources

- **Stripe Support**: [support.stripe.com](https://support.stripe.com)
- **Status Page**: [status.stripe.com](https://status.stripe.com)
- **API Reference**: [stripe.com/docs/api](https://stripe.com/docs/api)
- **Production Best Practices**: [stripe.com/docs/development/checklist](https://stripe.com/docs/development/checklist)

## ⚡ Quick Commands

```bash
# Deploy to production (Vercel)
vercel --prod

# Check production logs
vercel logs --prod

# Test production webhook
curl -X POST https://yourdomain.com/api/stripe/webhooks \
  -H "Content-Type: application/json" \
  -d '{"test": true}'
```

---

**Remember**: You're now handling real money. Double-check everything, test thoroughly, and monitor continuously!