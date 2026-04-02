const Pricing = require('../models/pricing');
const mongoose = require('mongoose');

exports.getPricingPlans = async (req, res) => {
    try {
        const pricing = await Pricing.find();
        res.status(200).json(pricing);
    } catch (error) {
        console.error("Error Fetching Pricing", error);
        res.status(500).json({ message: "failed to fetch pricing" });
    }
}

exports.updatePricingPlan = async (req, res) => {
    try {
        const id = req.params.id;
        const { amount, prefix } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid pricing ID format." });
        }

        const updatedPlan = await Pricing.findByIdAndUpdate(
            id,
            { amount, prefix },
            { new: true, runValidators: true }
        );

        if (!updatedPlan) {
            return res.status(404).json({ message: "Pricing plan not found." });
        }

        res.status(200).json({
            message: "Pricing plan updated successfully.",
            plan: updatedPlan
        });

    } catch (error) {
        console.error("Error updating pricing plan:", error);
        res.status(500).json({
            message: "Server error updating pricing.",
            error: error.message
        });
    }
}

exports.initializePricing = async (req, res) => {
    try {
        const count = await Pricing.countDocuments();
        if (count > 0) {
            return res.status(400).json({ message: "Pricing plans already initialized." });
        }

        const defaultPricing = [
            { title: 'Landing Page', desc: 'Ideal for launching a new product, app, or marketing campaign.', amount: '35,000', prefix: '₹', isPopular: false, buttonText: 'Get Started', features: ['Up to 5 Pages', 'Custom UI/UX Design', 'Fully Mobile Responsive', 'Fundamental SEO Setup', '14 Days Post-Launch Support'] },
            { title: 'E-Commerce', desc: 'A complete online store designed to maximize user sales and retention.', amount: '85,000', prefix: '₹', isPopular: true, buttonText: 'Get Started', features: ['Comprehensive Store Setup', 'Seamless Payment Integration', 'Inventory Dashboard Included', 'Advanced SEO Setup', '30 Days Priority Support'] },
            { title: 'Custom Web App', desc: 'Complex custom features designed to solve your unique business challenges.', amount: '1,50,000', prefix: '₹', isPopular: false, buttonText: "Let's Discuss", features: ['Tailored Application Architecture', 'Secure Database & API Integrations', 'Scalable Infrastructure Design', 'Custom User Authentication', '60 Days Priority Support'] }
        ];

        const inserted = await Pricing.insertMany(defaultPricing);
        res.status(201).json(inserted);
    } catch (error) {
        console.error("Error initializing pricing", error);
        res.status(500).json({ message: "failed to initialize pricing" });
    }
}
