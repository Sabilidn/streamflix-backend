const express = require('express');
const Subscription = require('../models/Subscription');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /subscription:
 *   get:
 *     summary: Get current user's subscription
 *     tags: [Subscription]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Subscription details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Subscription'
 *       404:
 *         description: Subscription not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/', auth, async (req, res) => {
  try {
    let subscription = await Subscription.findOne({ userId: req.user._id });

    if (!subscription) {
      // Create default free subscription if none exists
      subscription = new Subscription({
        userId: req.user._id,
        plan: 'free',
        status: 'active'
      });
      await subscription.save();
    }

    res.json({
      success: true,
      data: subscription
    });
  } catch (error) {
    console.error('Subscription retrieval error:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving subscription'
    });
  }
});

/**
 * @swagger
 * /subscription/upgrade:
 *   post:
 *     summary: Upgrade subscription plan
 *     tags: [Subscription]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - plan
 *             properties:
 *               plan:
 *                 type: string
 *                 enum: [premium, premium_plus]
 *                 description: New subscription plan
 *     responses:
 *       200:
 *         description: Subscription upgraded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Subscription'
 *       400:
 *         description: Invalid plan or already subscribed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/upgrade', auth, async (req, res) => {
  try {
    const { plan } = req.body;

    if (!['premium', 'premium_plus'].includes(plan)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid plan. Must be premium or premium_plus'
      });
    }

    let subscription = await Subscription.findOne({ userId: req.user._id });

    if (!subscription) {
      subscription = new Subscription({
        userId: req.user._id,
        plan: plan,
        status: 'active'
      });
    } else {
      if (subscription.plan === plan) {
        return res.status(400).json({
          success: false,
          message: `Already subscribed to ${plan} plan`
        });
      }

      subscription.plan = plan;
      subscription.status = 'active';
      subscription.currentPeriodStart = new Date();
      subscription.currentPeriodEnd = new Date();
      subscription.currentPeriodEnd.setMonth(subscription.currentPeriodEnd.getMonth() + 1);
    }

    await subscription.save();

    res.json({
      success: true,
      message: `Subscription upgraded to ${plan} successfully`,
      data: subscription
    });
  } catch (error) {
    console.error('Subscription upgrade error:', error);
    res.status(500).json({
      success: false,
      message: 'Error upgrading subscription'
    });
  }
});

/**
 * @swagger
 * /subscription/downgrade:
 *   post:
 *     summary: Downgrade to free plan
 *     tags: [Subscription]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Subscription downgraded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Subscription'
 *       400:
 *         description: Already on free plan
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/downgrade', auth, async (req, res) => {
  try {
    let subscription = await Subscription.findOne({ userId: req.user._id });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found'
      });
    }

    if (subscription.plan === 'free') {
      return res.status(400).json({
        success: false,
        message: 'Already on free plan'
      });
    }

    subscription.plan = 'free';
    subscription.status = 'active';
    subscription.currentPeriodStart = new Date();
    subscription.currentPeriodEnd = new Date();
    subscription.currentPeriodEnd.setMonth(subscription.currentPeriodEnd.getMonth() + 1);
    subscription.cancelAtPeriodEnd = false;

    await subscription.save();

    res.json({
      success: true,
      message: 'Subscription downgraded to free successfully',
      data: subscription
    });
  } catch (error) {
    console.error('Subscription downgrade error:', error);
    res.status(500).json({
      success: false,
      message: 'Error downgrading subscription'
    });
  }
});

/**
 * @swagger
 * /subscription/cancel:
 *   post:
 *     summary: Cancel subscription (cancel at period end)
 *     tags: [Subscription]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Subscription cancellation scheduled
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Subscription'
 *       400:
 *         description: Already canceled or on free plan
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/cancel', auth, async (req, res) => {
  try {
    const subscription = await Subscription.findOne({ userId: req.user._id });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found'
      });
    }

    if (subscription.plan === 'free') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel free subscription'
      });
    }

    if (subscription.cancelAtPeriodEnd) {
      return res.status(400).json({
        success: false,
        message: 'Subscription already scheduled for cancellation'
      });
    }

    subscription.cancelAtPeriodEnd = true;
    await subscription.save();

    res.json({
      success: true,
      message: 'Subscription will be canceled at the end of the billing period',
      data: subscription
    });
  } catch (error) {
    console.error('Subscription cancellation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error canceling subscription'
    });
  }
});

/**
 * @swagger
 * /subscription/reactivate:
 *   post:
 *     summary: Reactivate canceled subscription
 *     tags: [Subscription]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Subscription reactivated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Subscription'
 *       400:
 *         description: Subscription not canceled or on free plan
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/reactivate', auth, async (req, res) => {
  try {
    const subscription = await Subscription.findOne({ userId: req.user._id });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found'
      });
    }

    if (subscription.plan === 'free') {
      return res.status(400).json({
        success: false,
        message: 'Cannot reactivate free subscription'
      });
    }

    if (!subscription.cancelAtPeriodEnd) {
      return res.status(400).json({
        success: false,
        message: 'Subscription is not scheduled for cancellation'
      });
    }

    subscription.cancelAtPeriodEnd = false;
    await subscription.save();

    res.json({
      success: true,
      message: 'Subscription reactivated successfully',
      data: subscription
    });
  } catch (error) {
    console.error('Subscription reactivation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error reactivating subscription'
    });
  }
});

/**
 * @swagger
 * /subscription/plans:
 *   get:
 *     summary: Get available subscription plans
 *     tags: [Subscription]
 *     responses:
 *       200:
 *         description: List of available plans
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       plan:
 *                         type: string
 *                       name:
 *                         type: string
 *                       price:
 *                         type: number
 *                       currency:
 *                         type: string
 *                       features:
 *                         type: array
 *                         items:
 *                           type: string
 */
router.get('/plans', async (req, res) => {
  try {
    const plans = [
      {
        plan: 'free',
        name: 'Free Plan',
        price: 0,
        currency: 'USD',
        features: [
          'SD Streaming',
          '1 Simultaneous Stream',
          'With Ads',
          'Basic Content Access'
        ]
      },
      {
        plan: 'premium',
        name: 'Premium Plan',
        price: 9.99,
        currency: 'USD',
        features: [
          'HD Streaming',
          '2 Simultaneous Streams',
          'Ad-Free Experience',
          'Offline Downloads',
          'All Content Access'
        ]
      },
      {
        plan: 'premium_plus',
        name: 'Premium Plus',
        price: 14.99,
        currency: 'USD',
        features: [
          '4K UHD Streaming',
          '4 Simultaneous Streams',
          'Ad-Free Experience',
          'Offline Downloads',
          'All Content Access',
          'Priority Support'
        ]
      }
    ];

    res.json({
      success: true,
      data: plans
    });
  } catch (error) {
    console.error('Plans retrieval error:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving subscription plans'
    });
  }
});

module.exports = router;
