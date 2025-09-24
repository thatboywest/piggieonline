// src/routes/api/piggybank/payment-status/[apiRef]/+server.js
import { json } from '@sveltejs/kit';
import PaymentWebhook from '$lib/server/models/paymentWebhook';
import { verifyToken } from '$lib/auth';

import { connectToDatabase } from '$lib/server/database';

export async function GET({ params, request }) {
    try {
        await connectToDatabase();
        
        // Authenticate user
        const user = await verifyToken(request);
        if (!user?.userId) {
            return json({ success: false, message: 'Authentication failed' }, { status: 401 });
        }

        const { apiRef } = params;
        if (!apiRef) {
            return json({ success: false, message: 'API reference is required' }, { status: 400 });
        }

        // Verify that this api_ref belongs to this user
        const apiRefParts = apiRef.split('_');
        if (apiRefParts.length < 4 || apiRefParts[2] !== user.userId || apiRefParts[0] !== 'piggy') {
            return json({ success: false, message: 'Unauthorized' }, { status: 403 });
        }

        // Find payment webhook record
        const webhookRecord = await PaymentWebhook.findOne({ apiRef });
        
        if (!webhookRecord) {
            return json({ 
                success: true, 
                status: 'PENDING', 
                message: 'Payment initiated, waiting for confirmation' 
            });
        }

        return json({
            success: true,
            status: webhookRecord.clearingStatus,
            amount: webhookRecord.netAmount,
            currency: webhookRecord.currency,
            mpesaReference: webhookRecord.mpesaReference,
            failedReason: webhookRecord.failedReason,
            processedAt: webhookRecord.updatedAt,
            message: getStatusMessage(webhookRecord.clearingStatus)
        });

    } catch (error) {
        console.error('❌ Payment status check error:', error);
        return json({ 
            success: false, 
            message: 'Failed to check payment status' 
        }, { status: 500 });
    }
}

function getStatusMessage(status) {
    switch (status) {
        case 'PENDING':
            return 'Payment is being processed';
        case 'PROCESSING':
            return 'Payment is in progress';
        case 'COMPLETE':
            return 'Payment completed successfully';
        case 'FAILED':
            return 'Payment failed';
        default:
            return 'Unknown payment status';
    }
}