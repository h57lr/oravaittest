const express = require('express');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { items, lang } = req.body;

    const lineItems = items.map(item => ({
      price_data: {
        currency: 'jod',
        product_data: {
          name: lang === 'ar' ? 'قناع الكولاجين الكوري الليلي' : 'Korean Collagen Night Mask',
          images: [item.image || `${req.protocol}://${req.get('host')}/images/product-main.jpg`],
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.quantity,
    }));

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${req.protocol}://${req.get('host')}/success.html?session_id={CHECKOUT_SESSION_ID}&lang=${lang}`,
      cancel_url: `${req.protocol}://${req.get('host')}/?lang=${lang}&canceled=true`,
      shipping_address_collection: {
        allowed_countries: ['JO', 'US', 'GB', 'AE', 'SA'],
      },
      metadata: {
        brand: 'Oravai',
        product: 'collagen-mask',
      },
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error('Stripe error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/config', (req, res) => {
  res.json({
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Oravai server running at http://localhost:${PORT}`);
});
