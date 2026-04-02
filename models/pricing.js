const mongoose = require("mongoose");
const PricingSchema = new mongoose.Schema({
    title: { type: String, required: true },
    amount: { type: String, required: true },
    prefix: { type: String, default: '₹' },
    desc: { type: String, required: true },
    features: [{ type: String }],
    isPopular: { type: Boolean, default: false },
    buttonText: { type: String, default: 'Get Started' }
}, { timestamps: true });
module.exports = mongoose.model('pricing', PricingSchema);
