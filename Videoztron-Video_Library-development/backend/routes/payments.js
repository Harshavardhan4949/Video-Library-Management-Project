require('dotenv').config();
const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Create a payment intent
router.post('/create-payment-intent', async (req, res) => {
  const { amount, videoId, userId } = req.body;
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount, // in cents, e.g. 199 for $1.99
      currency: 'usd',
      metadata: { videoId, userId }
    });
    res.send({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
