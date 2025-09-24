// src/routes/api/piggybank/[piggyId]/deposit/+server.js
import { json } from '@sveltejs/kit';
import IntaSend from 'intasend-node';
import { verifyToken } from '$lib/auth';
import User from '$lib/server/models/Users';
import PiggyBank from '$lib/server/models/piggy';
import { INTASEND_PUBLIC_KEY, INTASEND_SECRET_KEY } from '$env/static/private';
import { PUBLIC_HOST } from '$env/static/public';
import { connectToDatabase } from '$lib/server/database';

export async function POST({ params, request }) {
    try {
        console.log('🔹 Processing PiggyBank Deposit Request');
        
        // Ensure database connection
        await connectToDatabase();
        
        // Authenticate user
        const user = await verifyToken(request);
        if (!user?.userId) {
            return json({ success: false, message: 'Authentication failed' }, { status: 401 });
        }

        // Parse request body
        let amount, description;
        try {
            const body = await request.json();
            amount = body.amount;
            description = body.description || 'PiggyBank deposit';
        } catch (error) {
            return json({ success: false, message: 'Invalid request body' }, { status: 400 });
        }

        // Validate amount
        if (!amount || amount <= 0) {
            return json({ success: false, message: 'Invalid amount' }, { status: 400 });
        }

        // Validate piggybank ID
        const { piggyId } = params;
        if (!piggyId) {
            return json({ success: false, message: 'PiggyBank ID is required' }, { status: 400 });
        }

        // Fetch user data
        const userData = await User.findById(user.userId);
        if (!userData || !userData.phoneNumber) {
            return json({ success: false, message: 'User or phone number not found' }, { status: 400 });
        }

        // Fetch piggybank data
        const piggyBank = await PiggyBank.findOne({ 
            _id: piggyId, 
            userId: user.userId, 
            isActive: true 
        });
        
        if (!piggyBank) {
            return json({ success: false, message: 'PiggyBank not found' }, { status: 404 });
        }

        // Check if goal is already achieved
        if (piggyBank.currentAmount >= piggyBank.targetAmount) {
            return json({ 
                success: false, 
                message: 'Goal already achieved! Consider creating a new piggybank.' 
            }, { status: 400 });
        }

        // Initialize IntaSend SDK
        const intasend = new IntaSend(INTASEND_PUBLIC_KEY, INTASEND_SECRET_KEY, false);

        // Generate API reference for piggybank deposit
        const apiRef = `piggy_${piggyBank._id}_${user.userId}_${Date.now()}`;

        // Format phone number (ensure it starts with 254 for Kenya)
        let formattedPhone = userData.phoneNumber.replace(/\D/g, ''); // Remove non-digits
        if (formattedPhone.startsWith('0')) {
            formattedPhone = '254' + formattedPhone.substring(1);
        } else if (!formattedPhone.startsWith('254')) {
            formattedPhone = '254' + formattedPhone;
        }

        console.log(`🔹 Initiating STK Push for PiggyBank: ${piggyBank.name}, Amount: ${amount}`);

        // Make STK push request
        const stkResponse = await intasend.collection().mpesaStkPush({
            first_name: userData.name.split(' ')[0] || 'Customer',
            last_name: userData.name.split(' ').slice(1).join(' ') || 'Saver',
            email: userData.email,
            host: PUBLIC_HOST || 'http://localhost:5173',
            amount: parseFloat(amount),
            phone_number: formattedPhone,
            api_ref: apiRef
        });

        console.log('🔹 STK Push Response:', stkResponse);

        if (!stkResponse?.invoice?.invoice_id) {
            return json({ 
                success: false, 
                message: 'Failed to initiate payment' 
            }, { status: 502 });
        }

        // Return success response
        return json({
            success: true,
            checkoutId: stkResponse.invoice.invoice_id,
            apiRef,
            piggyBankName: piggyBank.name,
            currentAmount: piggyBank.currentAmount,
            targetAmount: piggyBank.targetAmount,
            depositAmount: amount,
            message: `Payment initiated for ${piggyBank.name}`
        });

    } catch (error) {
        console.error('❌ PiggyBank deposit initiation error:', error);
        return json({ 
            success: false, 
            message: 'Payment initiation failed',
            error: error instanceof Error ? error.message : String(error)
        }, { status: 500 });
    }
}