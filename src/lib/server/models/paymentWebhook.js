// $lib/server/model/paymentWebhook.js
import mongoose from 'mongoose';

const paymentWebhookSchema = new mongoose.Schema({
    // Use invoice_id from IntaSend
    invoiceId: {
        type: String,
        required: false
    },
    // API reference from IntaSend
    apiRef: {
        type: String,
        required: true,
        index: true
    },
    // Payment provider (M-PESA, CARD, etc.)
    provider: {
        type: String,
        required: false
    },
    // Payment amount
    netAmount: {
        type: Number,
        required: false
    },
    // Currency
    currency: {
        type: String,
        required: false,
        default: 'KES'
    },
    // Payment status (PENDING, PROCESSING, COMPLETE, FAILED)
    clearingStatus: {
        type: String,
        required: true
    },
    // M-PESA reference number (if applicable)
    mpesaReference: {
        type: String,
        required: false
    },
    // Reason for failure (if applicable)
    failedReason: {
        type: String,
        required: false
    },
    // Timestamp when webhook was received
    receivedAt: {
        type: Date,
        required: true,
        default: Date.now
    },
    // Timestamp when webhook was last updated
    updatedAt: {
        type: Date,
        required: true,
        default: Date.now
    }
});

// Create model if it doesn't exist yet (for HMR in development)
const PaymentWebhook = mongoose.models.PaymentWebhook || mongoose.model('PaymentWebhook', paymentWebhookSchema);

export default PaymentWebhook;