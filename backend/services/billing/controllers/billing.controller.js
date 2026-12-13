import { PLANS } from "../config/Plans.js"
import razorpay from "../config/razorpay.js"
import Payment from "../models/payment.model.js"

import crypto from "crypto";
import axios from "axios";

export const createOrder = async (req, res) => {
    try {
        const { plan } = req.body || {};
        const userId = req.headers["x-user-id"];

        if (!userId) {
            return res.status(401).json({
                message: "User ID missing"
            });
        }
        console.log("BODY:", req.body);
        console.log("PLAN:", req.body?.plan);
        console.log("AVAILABLE PLANS:", Object.keys(PLANS));
        const selectedPlan = PLANS[plan];

        if (!selectedPlan) {
            return res.status(404).json({
                message: "Plan not found"
            });
        }

        const order = await razorpay.orders.create({
            amount: selectedPlan.amount * 100,
            currency: "INR",
            receipt: `receipt-${Date.now()}`
        });

        await Payment.create({
            userId,
            orderId: order.id,
            amount: selectedPlan.amount,
            credits: selectedPlan.credits,
            plan: selectedPlan.id,
            currency: order.currency,
            status: "created"
        });

        return res.status(200).json({
            order,
            plan: selectedPlan
        });

    } catch (error) {
        console.error("Create Order Error:", error);

        return res.status(500).json({
            message: "Failed to create payment order"
        });
    }
}; 

export const verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body || {};

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                message: "Missing payment details"
            });
        }

        const generatedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        // Secure signature comparison
        const expected = Buffer.from(generatedSignature, "hex");
        const received = Buffer.from(razorpay_signature, "hex");

        if (
            expected.length !== received.length ||
            !crypto.timingSafeEqual(expected, received)
        ) {
            return res.status(400).json({
                message: "Payment verification failed"
            });
        }

        const payment = await Payment.findOne({
            orderId: razorpay_order_id
        });

        if (!payment) {
            return res.status(404).json({
                message: "Payment not found"
            });
        }

        // Prevent duplicate credit allocation
        if (payment.status === "paid") {
            return res.status(200).json({
                message: "Payment already verified"
            });
        }

        payment.status = "paid";
        payment.paymentId = razorpay_payment_id;

        await payment.save();

        // Update user's subscription and credits
        await axios.post(
            `${process.env.AUTH_SERVICE}/update-plan`,
            {
                userId: payment.userId,
                plan: payment.plan,
                credits: payment.credits
            }
        );

        return res.status(200).json({
            message: "Payment verified successfully"
        });

    } catch (error) {
        console.error("Verify Payment Error:", error);

        return res.status(500).json({
            message: "Payment verification failed"
        });
    }
};