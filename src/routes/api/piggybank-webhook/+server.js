// src/routes/api/piggybank-webhook/+server.js
import { json } from '@sveltejs/kit';
import PaymentWebhook from '$lib/server/models/paymentWebhook';

import PiggyBank from '$lib/server/models/piggy';
import mongoose from 'mongoose';
import { connectToDatabase } from '$lib/server/database';

const INTASEND_CHALLENGE = "piggybank_challenge_2024";

export async function POST({ request }) {
    try {
        // Ensure database connection is established
        await connectToDatabase();
        
        const body = await request.json();
        console.log('🔹 PiggyBank Webhook payload received:', JSON.stringify(body, null, 2));

        const {
            invoice_id,
            state, // PENDING, PROCESSING, COMPLETE, FAILED
            provider,
            net_amount,
            currency,
            api_ref,
            mpesa_reference,
            failed_reason,
            challenge
        } = body;

        // 🔹 Handle Webhook Challenge
        if (challenge) {
            console.log(`🔸 Challenge received: ${challenge}`);
            if (challenge !== INTASEND_CHALLENGE) {
                console.error('❌ Invalid challenge received');
                return json({ success: false, message: 'Invalid challenge' }, { status: 401 });
            }
            
            if (!state || !api_ref) {
                console.log('✅ Challenge-only request validated');
                return json({ success: true, message: 'Challenge validated' }, { status: 200 });
            }
            console.log('✅ Challenge validated, continuing with payment processing');
        }

        if (!api_ref) {
            console.error('❌ Missing api_ref in webhook payload');
            return json({ success: false, message: 'Missing api_ref' }, { status: 400 });
        }

        console.log(`🔹 Processing piggybank webhook for api_ref: ${api_ref}, state: ${state}`);

        // 🔹 Save webhook event in database
        try {
            const existingWebhook = await PaymentWebhook.findOne({ apiRef: api_ref });
            
            if (existingWebhook) {
                console.log(`🔄 Updating existing webhook record for ${api_ref} from ${existingWebhook.clearingStatus} to ${state}`);
                existingWebhook.clearingStatus = state;
                existingWebhook.updatedAt = new Date();
                if (failed_reason) existingWebhook.failedReason = failed_reason;
                if (mpesa_reference) existingWebhook.mpesaReference = mpesa_reference;
                await existingWebhook.save();
            } else {
                console.log(`🆕 Creating new webhook record for ${api_ref} with state ${state}`);
                await PaymentWebhook.create({
                    apiRef: api_ref,
                    invoiceId: invoice_id || null,
                    provider: provider || 'M-Pesa',
                    netAmount: net_amount || 0,
                    currency: currency || 'KES',
                    clearingStatus: state,
                    mpesaReference: mpesa_reference || null,
                    failedReason: failed_reason || null,
                    receivedAt: new Date(),
                    updatedAt: new Date()
                });
            }
            
            console.log(`✅ Webhook event logged for ${api_ref}`);
        } catch (dbError) {
            console.error('❌ Failed to save webhook event:', dbError);
        }

        // 🔹 Process COMPLETE payments
        if (state === 'COMPLETE') {
            try {
                // Extract piggybank ID and user ID from api_ref
                const apiRefParts = api_ref.split('_'); // Expected: piggy_<piggyId>_<userId>_<timestamp>
                if (apiRefParts.length < 4 || apiRefParts[0] !== 'piggy') {
                    console.log(`⚠️ Skipping piggybank update: Invalid api_ref format: ${api_ref}`);
                    return json({ success: true, message: 'Webhook processed, invalid api_ref format', status: state });
                }

                const piggyBankId = apiRefParts[1];
                const userId = apiRefParts[2];
                const depositAmount = parseFloat(net_amount);

                if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(piggyBankId)) {
                    console.log(`⚠️ Invalid IDs: userId=${userId}, piggyBankId=${piggyBankId}`);
                    return json({ success: true, message: 'Webhook processed, invalid IDs', status: state });
                }

                // Find the piggybank
                const piggyBank = await PiggyBank.findOne({
                    _id: piggyBankId,
                    userId: userId,
                    isActive: true
                });

                if (!piggyBank) {
                    console.warn('⚠️ PiggyBank not found:', piggyBankId);
                    return json({ success: true, message: 'Webhook processed, piggybank not found', status: state });
                }

                // Add transaction and update amount
                piggyBank.transactions.push({
                    amount: depositAmount,
                    type: 'deposit',
                    description: `M-Pesa deposit - ${mpesa_reference || invoice_id}`,
                    date: new Date()
                });

                // Update current amount
                const newAmount = piggyBank.currentAmount + depositAmount;
                piggyBank.currentAmount = newAmount;

                await piggyBank.save();

                console.log(`✅ PiggyBank ${piggyBank.name} updated: +${depositAmount} (Total: ${newAmount}/${piggyBank.targetAmount})`);

                // Check if goal is achieved
                if (newAmount >= piggyBank.targetAmount) {
                    console.log(`🎉 Goal achieved for PiggyBank: ${piggyBank.name}!`);
                    // Here you could send a notification to the user
                    // Example: await sendGoalAchievedNotification(userId, piggyBank);
                }

            } catch (piggyError) {
                console.error('❌ Failed to update piggybank:', piggyError);
                return json({ 
                    success: true, 
                    message: 'Webhook processed, but piggybank update failed', 
                    status: state 
                });
            }
        } else {
            console.log(`ℹ️ Payment state is ${state}. No piggybank update needed.`);
        }

        return json({ success: true, message: 'Webhook processed successfully', status: state });

    } catch (error) {
        console.error('❌ PiggyBank webhook processing error:', error);
        return json({ 
            success: false, 
            message: 'Webhook processing failed', 
            error: error.message 
        }, { status: 500 });
    }
}