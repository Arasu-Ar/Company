const express = require('express');
const router = express.Router();
const { getPricingPlans, updatePricingPlan, initializePricing } = require('../controllers/pricingController');
const authMiddleware = require('../middleware/auth-middleware');

router.get('/', getPricingPlans);
router.put('/:id', authMiddleware, updatePricingPlan);
router.post('/init', initializePricing);

module.exports = router;
