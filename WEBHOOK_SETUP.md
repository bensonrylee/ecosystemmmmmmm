# Stripe Webhook Setup Guide

## ✅ Your Webhook is Configured!

Your webhook signing secret has been saved to `.env.local`:
```
STRIPE_WEBHOOK_SECRET=whsec_9Iuu9rKJORC2gaF8YV6fQhCIy3ZsNfGI
```

## 📍 Webhook Endpoint URLs

### For Different Environments:

#### Local Development (choose one):
```bash
# Option 1: Using Stripe CLI (Recommended)
stripe listen --forward-to localhost:3000/api/stripe/webhooks

# Option 2: Using ngrok
ngrok http 3000
# Then use: https://your-subdomain.ngrok.io/api/stripe/webhooks
```

#### Production Deployment:
- **Vercel**: `https://your-app.vercel.app/api/stripe/webhooks`
- **Custom Domain**: `https://yourdomain.com/api/stripe/webhooks`

## 🎯 Events Your Webhook Handles

### Payment Events
- ✅ `payment_intent.succeeded` - Payment authorized/captured
- ✅ `payment_intent.payment_failed` - Payment failed
- ✅ `payment_intent.canceled` - Payment canceled

### Charge Events  
- ✅ `charge.succeeded` - Charge completed
- ✅ `charge.failed` - Charge failed
- ✅ `charge.refunded` - Refund processed

### Connect Account Events
- ✅ `account.updated` - Provider account status changed
- ✅ `account.application.deauthorized` - Account disconnected

### Transfer/Payout Events
- ✅ `transfer.created` - Transfer to provider initiated
- ✅ `transfer.reversed` - Transfer reversed
- ✅ `payout.created` - Payout created
- ✅ `payout.paid` - Payout completed
- ✅ `payout.failed` - Payout failed

## 🧪 Testing Your Webhook

### 1. Start Your Development Server
```bash
npm run dev
```

### 2. Start Webhook Forwarding
```bash
# In a new terminal
npm run test:webhook
```

### 3. Trigger Test Events
```bash
# In another terminal, trigger test events:

# Test successful payment
stripe trigger payment_intent.succeeded

# Test failed payment
stripe trigger payment_intent.payment_failed

# Test refund
stripe trigger charge.refunded

# Test account update
stripe trigger account.updated
```

### 4. View Webhook Logs
Your webhook includes built-in logging. Check your terminal for:
- 📨 Received events
- ⚡ Processing status
- ✅ Success confirmations
- ❌ Error messages

## 🔍 Monitoring Webhook Activity

### View Logs in Stripe Dashboard
1. Go to [Stripe Dashboard → Webhooks](https://dashboard.stripe.com/webhooks)
2. Click on your webhook endpoint
3. View recent events and their status

### Built-in Logging
The webhook automatically logs:
- Event reception
- Processing status
- Success/failure
- Processing time
- Error details

## 🚨 Troubleshooting

### Common Issues:

#### 1. Signature Verification Failed
```
Error: Webhook signature verification failed
```
**Solution**: Ensure your `STRIPE_WEBHOOK_SECRET` matches the one in Stripe Dashboard

#### 2. 404 Not Found
```
POST /api/stripe/webhooks 404
```
**Solution**: Check your endpoint URL is correct and server is running

#### 3. Timeout Errors
```
Webhook delivery timed out
```
**Solution**: Ensure your handler responds within 20 seconds

#### 4. Missing Events
**Solution**: Check you've selected all required events in Stripe Dashboard

## 📊 Webhook Event Flow

```mermaid
graph TD
    A[Stripe Event Occurs] --> B[Webhook Sent to Your Endpoint]
    B --> C{Signature Valid?}
    C -->|Yes| D[Process Event]
    C -->|No| E[Return 400 Error]
    D --> F{Event Type?}
    F -->|Payment Success| G[Mark Booking Paid]
    F -->|Payment Failed| H[Mark Booking Failed]
    F -->|Charge Captured| I[Release from Escrow]
    F -->|Refund| J[Process Refund]
    G --> K[Return 200 OK]
    H --> K
    I --> K
    J --> K
```

## 🔒 Security Best Practices

1. **Always verify webhook signatures** - Already implemented ✅
2. **Use HTTPS in production** - Required for security
3. **Respond quickly** - Process async if needed
4. **Idempotency** - Handle duplicate events gracefully
5. **Log everything** - For debugging and audit trails

## 🚀 Deployment Checklist

Before going to production:

- [ ] Update webhook URL in Stripe Dashboard to production URL
- [ ] Ensure all environment variables are set in production
- [ ] Test webhook with live mode test events
- [ ] Set up monitoring/alerting for webhook failures
- [ ] Implement retry logic for critical operations
- [ ] Set up database backups for payment records

## 📝 Quick Commands Reference

```bash
# Test webhook locally
npm run test:webhook

# Start Stripe listener
npm run stripe:listen

# Trigger test payment
stripe trigger payment_intent.succeeded

# View webhook events in Dashboard
stripe events list

# Replay failed events
stripe events resend evt_xxxxx
```

## 🆘 Need Help?

- [Stripe Webhook Documentation](https://stripe.com/docs/webhooks)
- [Webhook Events Reference](https://stripe.com/docs/api/events/types)
- [Stripe CLI Documentation](https://stripe.com/docs/stripe-cli)
- Check logs in your terminal for detailed error messages
- View failed events in [Stripe Dashboard](https://dashboard.stripe.com/webhooks)