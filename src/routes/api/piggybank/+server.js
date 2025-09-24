// src/routes/api/piggybank/+server.js - GET all piggybanks and CREATE new piggybank
import { json } from '@sveltejs/kit';
import { verifyToken } from '$lib/auth';
import PiggyBank from '$lib/server/models/piggy';
import { connectToDatabase } from '$lib/server/database';


// GET /api/piggybank - Get all piggybanks for authenticated user
export async function GET({ request, url }) {
    try {
        await connectToDatabase();
        
        // Authenticate user
        const user = await verifyToken(request);
        if (!user?.userId) {
            return json({ success: false, message: 'Authentication failed' }, { status: 401 });
        }

        // Get query parameters for filtering
        const searchParams = url.searchParams;
        const isActive = searchParams.get('active') !== 'false'; // Default to true
        const goal = searchParams.get('goal');
        const sort = searchParams.get('sort') || 'createdAt'; // Default sort by creation date
        const order = searchParams.get('order') === 'asc' ? 1 : -1; // Default descending

        // Build query
        let query = { userId: user.userId, isActive };
        if (goal && goal !== 'all') {
            query.goal = goal;
        }

        // Execute query
        const piggyBanks = await PiggyBank.find(query).sort({ [sort]: order });

        // Calculate summary statistics
        const summary = {
            totalPiggyBanks: piggyBanks.length,
            totalSaved: piggyBanks.reduce((sum, pb) => sum + pb.currentAmount, 0),
            totalTarget: piggyBanks.reduce((sum, pb) => sum + pb.targetAmount, 0),
            completedGoals: piggyBanks.filter(pb => pb.isGoalAchieved).length,
            activeGoals: piggyBanks.filter(pb => !pb.isGoalAchieved).length
        };

        return json({
            success: true,
            count: piggyBanks.length,
            summary,
            data: piggyBanks
        });

    } catch (error) {
        console.error('❌ Get piggybanks error:', error);
        return json({ 
            success: false, 
            message: 'Failed to fetch piggybanks' 
        }, { status: 500 });
    }
}

// POST /api/piggybank - Create new piggybank
export async function POST({ request, cookies }) {
    try {
        await connectToDatabase();
        
        // Method 1: Use the updated verifyToken
        const user = await verifyToken(request);
        
        // Method 2: Alternative using cookies directly (if Method 1 fails)
        // const token = request.headers.get('authorization')?.replace('Bearer ', '') || 
        //               cookies.get('authToken') || cookies.get('token');
        // const user = token ? verifyTokenString(token) : null;

        if (!user?.userId) {
            return json({ 
                success: false, 
                message: 'Authentication required. Please log in.' 
            }, { status: 401 });
        }

        // Parse request body
        const body = await request.json();
        const { name, targetAmount, goal, deadline, description } = body;

        // Validate required fields
        if (!name || !targetAmount) {
            return json({ 
                success: false, 
                message: 'Name and target amount are required' 
            }, { status: 400 });
        }

        if (targetAmount <= 0) {
            return json({ 
                success: false, 
                message: 'Target amount must be greater than 0' 
            }, { status: 400 });
        }

        // Create new piggybank
        const piggyBank = new PiggyBank({
            name: name.trim(),
            targetAmount: parseFloat(targetAmount),
            goal: goal || 'Custom',
            deadline: deadline ? new Date(deadline) : null,
            description: description?.trim() || '',
            userId: user.userId
        });

        await piggyBank.save();

        console.log('✅ PiggyBank created successfully for user:', user.userId);

        return json({
            success: true,
            message: 'PiggyBank created successfully',
            data: piggyBank
        }, { status: 201 });

    } catch (error) {
        console.error('❌ Create piggybank error:', error);

        // Handle validation errors
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return json({
                success: false,
                message: 'Validation error',
                errors
            }, { status: 400 });
        }

        return json({ 
            success: false, 
            message: 'Failed to create piggybank' 
        }, { status: 500 });
    }
}