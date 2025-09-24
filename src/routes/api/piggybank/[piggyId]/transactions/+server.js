// src/routes/api/piggybank/[piggyId]/transactions/+server.js - Get transaction history
import { json } from '@sveltejs/kit';
import { verifyToken } from '$lib/auth';

import PiggyBank from '$lib/server/models/piggy';
import mongoose from 'mongoose';
import { connectToDatabase } from '$lib/server/database';

// GET /api/piggybank/[piggyId]/transactions - Get transaction history
export async function GET({ params, request, url }) {
    try {
        await connectToDatabase();
        
        // Authenticate user
        const user = await verifyToken(request);
        if (!user?.userId) {
            return json({ success: false, message: 'Authentication failed' }, { status: 401 });
        }

        const { piggyId } = params;
        if (!mongoose.Types.ObjectId.isValid(piggyId)) {
            return json({ success: false, message: 'Invalid piggybank ID' }, { status: 400 });
        }

        // Get query parameters for pagination and filtering
        const searchParams = url.searchParams;
        const page = parseInt(searchParams.get('page')) || 1;
        const limit = Math.min(parseInt(searchParams.get('limit')) || 20, 100); // Max 100 per page
        const type = searchParams.get('type'); // 'deposit' or 'withdrawal'
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        // Find piggybank
        const piggyBank = await PiggyBank.findOne({
            _id: piggyId,
            userId: user.userId,
            isActive: true
        }).select('transactions name targetAmount currentAmount');

        if (!piggyBank) {
            return json({ success: false, message: 'PiggyBank not found' }, { status: 404 });
        }

        // Filter transactions
        let transactions = [...piggyBank.transactions];

        // Filter by type
        if (type && ['deposit', 'withdrawal'].includes(type)) {
            transactions = transactions.filter(t => t.type === type);
        }

        // Filter by date range
        if (startDate) {
            const start = new Date(startDate);
            transactions = transactions.filter(t => new Date(t.date) >= start);
        }
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999); // End of day
            transactions = transactions.filter(t => new Date(t.date) <= end);
        }

        // Sort by date (newest first)
        transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

        // Calculate totals
        const totalTransactions = transactions.length;
        const totalDeposits = transactions
            .filter(t => t.type === 'deposit')
            .reduce((sum, t) => sum + t.amount, 0);
        const totalWithdrawals = transactions
            .filter(t => t.type === 'withdrawal')
            .reduce((sum, t) => sum + t.amount, 0);

        // Paginate
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedTransactions = transactions.slice(startIndex, endIndex);

        // Calculate pagination info
        const totalPages = Math.ceil(totalTransactions / limit);
        const hasNextPage = page < totalPages;
        const hasPrevPage = page > 1;

        return json({
            success: true,
            piggyBankInfo: {
                id: piggyBank._id,
                name: piggyBank.name,
                currentAmount: piggyBank.currentAmount,
                targetAmount: piggyBank.targetAmount,
                progress: piggyBank.targetAmount > 0 ? (piggyBank.currentAmount / piggyBank.targetAmount) * 100 : 0
            },
            transactions: paginatedTransactions.map(transaction => ({
                id: transaction._id,
                type: transaction.type,
                amount: transaction.amount,
                description: transaction.description,
                date: transaction.date,
                createdAt: transaction.createdAt
            })),
            summary: {
                totalTransactions,
                totalDeposits,
                totalWithdrawals,
                netAmount: totalDeposits - totalWithdrawals
            },
            pagination: {
                currentPage: page,
                totalPages,
                totalItems: totalTransactions,
                itemsPerPage: limit,
                hasNextPage,
                hasPrevPage,
                nextPage: hasNextPage ? page + 1 : null,
                prevPage: hasPrevPage ? page - 1 : null
            },
            filters: {
                type: type || null,
                startDate: startDate || null,
                endDate: endDate || null
            }
        });

    } catch (error) {
        console.error('Error fetching transaction history:', error);
        return json({ 
            success: false, 
            message: 'Failed to fetch transaction history',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        }, { status: 500 });
    }
}

// POST /api/piggybank/[piggyId]/transactions - Add new transaction
export async function POST({ params, request }) {
    try {
        await connectToDatabase();
        
        // Authenticate user
        const user = await authenticateUser(request);
        if (!user?.userId) {
            return json({ success: false, message: 'Authentication failed' }, { status: 401 });
        }

        const { piggyId } = params;
        if (!mongoose.Types.ObjectId.isValid(piggyId)) {
            return json({ success: false, message: 'Invalid piggybank ID' }, { status: 400 });
        }

        const body = await request.json();
        const { type, amount, description } = body;

        // Validate input
        if (!type || !['deposit', 'withdrawal'].includes(type)) {
            return json({ success: false, message: 'Invalid transaction type' }, { status: 400 });
        }

        if (!amount || typeof amount !== 'number' || amount <= 0) {
            return json({ success: false, message: 'Amount must be a positive number' }, { status: 400 });
        }

        // Find piggybank
        const piggyBank = await PiggyBank.findOne({
            _id: piggyId,
            userId: user.userId,
            isActive: true
        });

        if (!piggyBank) {
            return json({ success: false, message: 'PiggyBank not found' }, { status: 404 });
        }

        // Check if withdrawal is possible
        if (type === 'withdrawal' && piggyBank.currentAmount < amount) {
            return json({ 
                success: false, 
                message: 'Insufficient funds for withdrawal' 
            }, { status: 400 });
        }

        // Create new transaction
        const newTransaction = {
            _id: new mongoose.Types.ObjectId(),
            type,
            amount,
            description: description || '',
            date: new Date(),
            createdAt: new Date()
        };

        // Update piggybank
        const amountChange = type === 'deposit' ? amount : -amount;
        const updatedPiggyBank = await PiggyBank.findByIdAndUpdate(
            piggyId,
            {
                $push: { transactions: newTransaction },
                $inc: { currentAmount: amountChange }
            },
            { new: true }
        ).select('transactions name targetAmount currentAmount');

        return json({
            success: true,
            message: `${type === 'deposit' ? 'Deposit' : 'Withdrawal'} successful`,
            transaction: {
                id: newTransaction._id,
                type: newTransaction.type,
                amount: newTransaction.amount,
                description: newTransaction.description,
                date: newTransaction.date,
                createdAt: newTransaction.createdAt
            },
            piggyBankInfo: {
                id: updatedPiggyBank._id,
                name: updatedPiggyBank.name,
                currentAmount: updatedPiggyBank.currentAmount,
                targetAmount: updatedPiggyBank.targetAmount,
                progress: updatedPiggyBank.targetAmount > 0 ? (updatedPiggyBank.currentAmount / updatedPiggyBank.targetAmount) * 100 : 0
            }
        }, { status: 201 });

    } catch (error) {
        console.error('Error adding transaction:', error);
        return json({ 
            success: false, 
            message: 'Failed to add transaction',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        }, { status: 500 });
    }
}