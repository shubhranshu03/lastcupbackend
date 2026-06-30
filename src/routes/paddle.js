import express from 'express';
import crypto from 'crypto';

const router = express.Router();

// Paddle webhook secret (you'll need to add this to your .env)
const PADDLE_WEBHOOK_SECRET = process.env.PADDLE_WEBHOOK_SECRET;

/**
 * Verify Paddle webhook signature
 * @param {string} body - Raw request body
 * @param {string} signature - Signature from X-Paddle-Signature header
 * @returns {boolean}
 */
const verifyPaddleSignature = (body, signature) => {
  if (!PADDLE_WEBHOOK_SECRET) {
    console.warn('⚠️  PADDLE_WEBHOOK_SECRET not set - webhook verification skipped');
    return true;
  }

  try {
    const hash = crypto
      .createHmac('sha256', PADDLE_WEBHOOK_SECRET)
      .update(body)
      .digest('base64');
    return hash === signature;
  } catch (err) {
    console.error('Error verifying Paddle signature:', err);
    return false;
  }
};

/**
 * Handle Paddle webhooks
 */
router.post('/webhooks', express.raw({ type: 'application/json' }), (req, res) => {
  try {
    const signature = req.headers['x-paddle-signature'];
    const body = req.body;

    // Verify webhook signature
    if (!verifyPaddleSignature(body, signature)) {
      console.warn('⚠️  Invalid Paddle webhook signature');
      return res.status(401).json({ success: false, message: 'Invalid signature' });
    }

    // Parse JSON body
    const event = JSON.parse(body);
    console.log(`📨 Received Paddle webhook: ${event.event_type}`);

    // Handle different event types
    switch (event.event_type) {
      case 'transaction.completed':
        handleTransactionCompleted(event.data);
        break;

      case 'transaction.updated':
        handleTransactionUpdated(event.data);
        break;

      case 'transaction.canceled':
        handleTransactionCanceled(event.data);
        break;

      default:
        console.log(`ℹ️  Unhandled event type: ${event.event_type}`);
    }

    // Always return 200 to acknowledge receipt
    res.status(200).json({ success: true });
  } catch (err) {
    console.error('❌ Error processing Paddle webhook:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

/**
 * Handle successful transaction
 */
const handleTransactionCompleted = (data) => {
  try {
    const {
      id: transactionId,
      customer_id,
      status,
      items,
      billing_period,
      created_at,
    } = data;

    console.log(`✅ Transaction completed:`, {
      transactionId,
      customerId: customer_id,
      status,
      items,
      billingPeriod: billing_period,
      createdAt: created_at,
    });

    // TODO: Update your database to mark user as paid
    // Example: Update user payment status in MongoDB or Supabase
    // db.users.updateOne({ paddleCustomerId: customer_id }, { isPaid: true })
  } catch (err) {
    console.error('Error handling transaction completed:', err);
  }
};

/**
 * Handle transaction update
 */
const handleTransactionUpdated = (data) => {
  try {
    const {
      id: transactionId,
      customer_id,
      status,
    } = data;

    console.log(`📝 Transaction updated:`, {
      transactionId,
      customerId: customer_id,
      status,
    });

    // Handle status changes
    if (status === 'completed') {
      handleTransactionCompleted(data);
    }
  } catch (err) {
    console.error('Error handling transaction updated:', err);
  }
};

/**
 * Handle transaction cancellation
 */
const handleTransactionCanceled = (data) => {
  try {
    const {
      id: transactionId,
      customer_id,
    } = data;

    console.log(`❌ Transaction canceled:`, {
      transactionId,
      customerId: customer_id,
    });

    // TODO: Handle cancellation logic if needed
  } catch (err) {
    console.error('Error handling transaction canceled:', err);
  }
};

export default router;
