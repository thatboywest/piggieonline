// src/routes/api/groups/+server.js - GET all groups and CREATE new group
import { json } from '@sveltejs/kit';
import { verifyToken } from '$lib/auth';
import GroupPiggyBank from '$lib/server/models/GroupPiggyBank';
import { connectToDatabase } from '$lib/server/database';
import User from '$lib/server/models/Users';

// GET /api/groups - Get all groups for authenticated user
export async function GET({ request, url }) {
    try {
        await connectToDatabase();
        
        const user = await verifyToken(request);
        if (!user?.userId) {
            return json({ success: false, message: 'Authentication failed' }, { status: 401 });
        }

        const searchParams = url.searchParams;
        const isActive = searchParams.get('active') !== 'false';
        const role = searchParams.get('role'); // 'admin' or 'member'
        const sort = searchParams.get('sort') || 'createdAt';
        const order = searchParams.get('order') === 'asc' ? 1 : -1;

        // Build query to find groups where user is a member
        let query = {
            isActive,
            'members.userId': user.userId,
            'members.isActive': true
        };

        if (role) {
            query['members.role'] = role;
        }

        const groups = await GroupPiggyBank.find(query)
            .populate('createdBy', 'name email')
            .populate('members.userId', 'name email')
            .sort({ [sort]: order });

        // Filter groups based on user's role if specified
        let filteredGroups = groups;
        if (role) {
            filteredGroups = groups.filter(group => {
                const userMember = group.members.find(member => 
                    member.userId._id.toString() === user.userId.toString()
                );
                return userMember && userMember.role === role;
            });
        }

        const summary = {
            totalGroups: filteredGroups.length,
            adminGroups: groups.filter(group => {
                const userMember = group.members.find(member => 
                    member.userId._id.toString() === user.userId.toString()
                );
                return userMember && userMember.role === 'admin';
            }).length,
            memberGroups: groups.filter(group => {
                const userMember = group.members.find(member => 
                    member.userId._id.toString() === user.userId.toString()
                );
                return userMember && userMember.role === 'member';
            }).length,
            totalContributed: filteredGroups.reduce((sum, group) => {
                const userMember = group.members.find(member => 
                    member.userId._id.toString() === user.userId.toString()
                );
                return sum + (userMember?.contributedAmount || 0);
            }, 0)
        };

        return json({
            success: true,
            count: filteredGroups.length,
            summary,
            data: filteredGroups
        });

    } catch (error) {
        console.error('❌ Get groups error:', error);
        return json({
            success: false,
            message: 'Failed to fetch groups'
        }, { status: 500 });
    }
}

// POST /api/groups - Create new group
export async function POST({ request }) {
    try {
        await connectToDatabase();
        
        const user = await verifyToken(request);
        if (!user?.userId) {
            return json({ success: false, message: 'Authentication failed' }, { status: 401 });
        }

        const body = await request.json();
        const { name, targetAmount, goal, deadline, description, settings } = body;

        // Validation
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

        // Create new group
        const newGroup = new GroupPiggyBank({
            name: name.trim(),
            targetAmount,
            goal: goal || 'Custom',
            deadline: deadline ? new Date(deadline) : undefined,
            description: description?.trim(),
            createdBy: user.userId,
            members: [{
                userId: user.userId,
                role: 'admin',
                joinedAt: new Date(),
                contributedAmount: 0,
                isActive: true
            }],
            settings: settings || {}
        });

        await newGroup.save();

        // Populate creator info
        await newGroup.populate('createdBy', 'name email');
        await newGroup.populate('members.userId', 'name email');

        return json({
            success: true,
            message: 'Group created successfully',
            data: newGroup
        }, { status: 201 });

    } catch (error) {
        console.error('❌ Create group error:', error);
        
        if (error.name === 'ValidationError') {
            return json({
                success: false,
                message: Object.values(error.errors)[0].message
            }, { status: 400 });
        }

        return json({
            success: false,
            message: 'Failed to create group'
        }, { status: 500 });
    }
}