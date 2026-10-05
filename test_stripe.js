const fs = require('fs');
const Stripe = require('stripe');

const envContent = fs.readFileSync('.env', 'utf8');
const match = envContent.match(/STRIPE_SECRET_KEY="([^"]+)"/);
if (!match) {
  console.log("No STRIPE_SECRET_KEY found in .env");
  process.exit(1);
}

const key = match[1];
console.log("Using key prefix:", key.substring(0, 10));

const stripe = new Stripe(key, { typescript: false });

async function testStripe() {
  try {
    const session = await stripe.checkout.sessions.create({
      line_items: [{
        price_data: {
          currency: 'thb',
          product_data: { name: 'Test' },
          unit_amount: 500,
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: 'http://localhost:3000/success',
    });
    console.log("Success! Session created:", session.id);
  } catch (error) {
    console.log("Stripe Error:", error.message);
  }
}

testStripe();
