#!/usr/bin/env node

/**
 * Stripe Webhook Testing Script
 * 
 * This script helps you test your webhook endpoint locally using the Stripe CLI
 * 
 * Usage:
 * 1. Install Stripe CLI: https://stripe.com/docs/stripe-cli
 * 2. Run: stripe login
 * 3. Run: npm run test:webhook
 */

const { exec } = require('child_process');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🚀 Stripe Webhook Testing Tool\n');
console.log('This tool will help you test your webhook endpoint.\n');

// Check if Stripe CLI is installed
exec('stripe --version', (error, stdout, stderr) => {
  if (error) {
    console.error('❌ Stripe CLI is not installed or not in PATH');
    console.log('\nPlease install Stripe CLI:');
    console.log('  Mac: brew install stripe/stripe-cli/stripe');
    console.log('  Windows: Download from https://github.com/stripe/stripe-cli/releases');
    console.log('  Linux: Download from https://github.com/stripe/stripe-cli/releases');
    process.exit(1);
  }
  
  console.log('✅ Stripe CLI found:', stdout.trim());
  console.log('');
  
  promptForEndpoint();
});

function promptForEndpoint() {
  rl.question('Enter your webhook endpoint URL (default: http://localhost:3000/api/stripe/webhooks): ', (endpoint) => {
    const webhookUrl = endpoint || 'http://localhost:3000/api/stripe/webhooks';
    
    console.log(`\n📡 Setting up webhook forwarding to: ${webhookUrl}\n`);
    
    // Start webhook forwarding
    const stripeProcess = exec(`stripe listen --forward-to ${webhookUrl}`, (error, stdout, stderr) => {
      if (error) {
        console.error('❌ Error starting webhook forwarding:', error);
        return;
      }
    });
    
    // Handle output from Stripe CLI
    stripeProcess.stdout.on('data', (data) => {
      const output = data.toString();
      
      // Look for the webhook signing secret
      if (output.includes('whsec_')) {
        const match = output.match(/whsec_[a-zA-Z0-9]+/);
        if (match) {
          console.log('\n🔑 Webhook Signing Secret Found:');
          console.log(`   ${match[0]}`);
          console.log('\n📝 Add this to your .env.local file:');
          console.log(`   STRIPE_WEBHOOK_SECRET=${match[0]}\n`);
        }
      }
      
      // Display webhook events
      if (output.includes('-->')) {
        console.log('📨 Event:', output.trim());
      } else if (output.includes('Ready!')) {
        console.log('✅ Webhook listener is ready!\n');
        console.log('📋 You can now trigger test events:\n');
        showTestCommands();
      } else {
        process.stdout.write(output);
      }
    });
    
    stripeProcess.stderr.on('data', (data) => {
      console.error('Error:', data.toString());
    });
    
    // Handle process termination
    process.on('SIGINT', () => {
      console.log('\n\n👋 Stopping webhook forwarding...');
      stripeProcess.kill();
      rl.close();
      process.exit(0);
    });
  });
}

function showTestCommands() {
  console.log('Test Payment Intent:');
  console.log('  stripe trigger payment_intent.succeeded\n');
  
  console.log('Test Failed Payment:');
  console.log('  stripe trigger payment_intent.payment_failed\n');
  
  console.log('Test Charge:');
  console.log('  stripe trigger charge.succeeded\n');
  
  console.log('Test Refund:');
  console.log('  stripe trigger charge.refunded\n');
  
  console.log('Test Connect Account Update:');
  console.log('  stripe trigger account.updated\n');
  
  console.log('Test Transfer:');
  console.log('  stripe trigger transfer.created\n');
  
  console.log('Test Payout:');
  console.log('  stripe trigger payout.paid\n');
  
  console.log('\n💡 Tip: Open a new terminal to run these test commands\n');
  console.log('Press Ctrl+C to stop the webhook listener\n');
}