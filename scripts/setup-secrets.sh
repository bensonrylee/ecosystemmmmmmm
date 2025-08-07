#!/bin/bash

# ECOSYSTEM Platform - Secret Manager Setup
# This script creates secrets in Google Cloud Secret Manager
# Run this once before deploying to production

set -e

PROJECT_ID="ecosystem-173281510199"

echo "🔐 Setting up Google Cloud secrets for ECOSYSTEM..."

# Function to create or update a secret
create_secret() {
  SECRET_NAME=$1
  SECRET_VALUE=$2
  
  # Check if secret exists
  if gcloud secrets describe $SECRET_NAME --project=$PROJECT_ID &>/dev/null; then
    echo "Updating secret: $SECRET_NAME"
    echo -n "$SECRET_VALUE" | gcloud secrets versions add $SECRET_NAME --data-file=- --project=$PROJECT_ID
  else
    echo "Creating secret: $SECRET_NAME"
    echo -n "$SECRET_VALUE" | gcloud secrets create $SECRET_NAME --data-file=- --project=$PROJECT_ID --replication-policy="automatic"
  fi
}

echo "⚠️  Please have the following values ready:"
echo "1. Clerk Secret Key"
echo "2. Clerk Webhook Secret"
echo "3. Supabase Service Role Key"
echo "4. Stripe Secret Key"
echo "5. Stripe Webhook Secret"
echo "6. Firebase Service Account JSON"
echo ""
read -p "👉 Press Enter to continue..."

# Clerk Secrets
read -sp "Enter Clerk Secret Key: " CLERK_SECRET
echo ""
create_secret "clerk-secret-key" "$CLERK_SECRET"

read -sp "Enter Clerk Webhook Secret: " CLERK_WEBHOOK
echo ""
create_secret "clerk-webhook-secret" "$CLERK_WEBHOOK"

# Supabase Secret
read -sp "Enter Supabase Service Role Key: " SUPABASE_KEY
echo ""
create_secret "supabase-service-key" "$SUPABASE_KEY"

# Stripe Secrets
read -sp "Enter Stripe Secret Key: " STRIPE_SECRET
echo ""
create_secret "stripe-secret-key" "$STRIPE_SECRET"

read -sp "Enter Stripe Webhook Secret: " STRIPE_WEBHOOK
echo ""
create_secret "stripe-webhook-secret" "$STRIPE_WEBHOOK"

# Firebase Service Account
echo "Paste Firebase Service Account JSON (press Ctrl+D when done):"
FIREBASE_JSON=$(cat)
create_secret "firebase-service-account" "$FIREBASE_JSON"

echo ""
echo "✅ All secrets have been configured!"
echo "📝 Next steps:"
echo "   1. Update .env.production with public keys"
echo "   2. Run: gcloud builds submit --config cloudbuild.yaml"
echo "   3. Your app will be live at: https://ecosystem-173281510199.northamerica-northeast2.run.app"