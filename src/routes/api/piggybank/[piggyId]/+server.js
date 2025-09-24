// src/routes/api/piggybank/[piggyId]/+server.js - GET, PUT, DELETE individual piggybank
import { json } from '@sveltejs/kit';
import { verifyToken } from '$lib/auth';

import PiggyBank from '$lib/server/models/piggy';
import mongoose from 'mongoose';
import { connectToDatabase } from '$lib/server/database';

// GET /api/piggybank/[piggyId] - Get single piggybank
export async function GET({ params, request }) {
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

        // Find piggybank
        const piggyBank = await PiggyBank.findOne({
            _id: piggyId,
            userId: user.userId,
            isActive: true
        });

        if (!piggyBank) {
            return json({ success: false, message: 'PiggyBank not found' }, { status: 404 });
        }

        return json({
            success: true,
            data: piggyBank
        });

    } catch (error) {
        console.error('❌ Get piggybank error:', error);
        return json({ 
            success: false, 
            message: 'Failed to fetch piggybank' 
        }, { status: 500 });
    }
}

// PUT /api/piggybank/[piggyId] - Update piggybank
export async function PUT({ params, request }) {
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

        // Parse request body
        const body = await request.json();
        const { name, targetAmount, goal, deadline, description } = body;

        // Find existing piggybank
        const existingPiggyBank = await PiggyBank.findOne({
            _id: piggyId,
            userId: user.userId,
            isActive: true
        });

        if (!existingPiggyBank) {
            return json({ success: false, message: 'PiggyBank not found' }, { status: 404 });
        }

        // Prepare update data
        const updateData = {};
        if (name !== undefined) updateData.name = name.trim();
        if (targetAmount !== undefined) {
            if (targetAmount <= 0) {
                return json({ 
                    success: false, 
                    message: 'Target amount must be greater than 0' 
                }, { status: 400 });
            }
            updateData.targetAmount = parseFloat(targetAmount);
        }
        if (goal !== undefined) updateData.goal = goal;
        if (deadline !== undefined) {
            updateData.deadline = deadline ? new Date(deadline) : null;
        }
        if (description !== undefined) updateData.description = description?.trim() || '';

        // Update piggybank
        const updatedPiggyBank = await PiggyBank.findByIdAndUpdate(
            piggyId,
            updateData,
            { new: true, runValidators: true }
        );

        return json({
            success: true,
            message: 'PiggyBank updated successfully',
            data: updatedPiggyBank
        });

    } catch (error) {
        console.error('❌ Update piggybank error:', error);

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
            message: 'Failed to update piggybank' 
        }, { status: 500 });
    }
}

// DELETE /api/piggybank/[piggyId] - Soft delete piggybank
export async function DELETE({ params, request }) {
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

        // Soft delete by setting isActive to false
        const piggyBank = await PiggyBank.findOneAndUpdate(
            { _id: piggyId, userId: user.userId },
            { isActive: false },
            { new: true }
        );

        if (!piggyBank) {
            return json({ success: false, message: 'PiggyBank not found' }, { status: 404 });
        }

        return json({
            success: true,
            message: 'PiggyBank deleted successfully'
        });

    } catch (error) {
        console.error('❌ Delete piggybank error:', error);
        return json({ 
            success: false, 
            message: 'Failed to delete piggybank' 
        }, { status: 500 });
    }
}