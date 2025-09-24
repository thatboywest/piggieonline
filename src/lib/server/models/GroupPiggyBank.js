import mongoose from 'mongoose';
import crypto from 'crypto';

const memberSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  joinedAt: {
    type: Date,
    default: Date.now
  },
  role: {
    type: String,
    enum: ['admin', 'member'],
    default: 'member'
  },
  contributedAmount: {
    type: Number,
    default: 0,
    min: [0, 'Contributed amount cannot be negative']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { _id: true });

const invitationSchema = new mongoose.Schema({
  inviteCode: {
    type: String,
   
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  expiresAt: {
    type: Date,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  usedBy: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    usedAt: {
      type: Date,
      default: Date.now
    }
  }],
  maxUses: {
    type: Number,
    default: 50 // Maximum number of people who can use this invitation
  }
}, { _id: true });

const transactionSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: true,
    min: 0.01
  },
  type: {
    type: String,
    enum: ['deposit', 'withdrawal'],
    required: true
  },
  description: {
    type: String,
    trim: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  }
}, { _id: true });

const groupPiggyBankSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Group piggy bank name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  
  targetAmount: {
    type: Number,
    required: [true, 'Target amount is required'],
    min: [0.01, 'Target amount must be greater than 0']
  },
  
  currentAmount: {
    type: Number,
    default: 0,
    min: [0, 'Current amount cannot be negative']
  },
  
  goal: {
    type: String,
    enum: ['Vacation', 'Emergency Fund', 'New Gadget', 'Education', 'House', 'Car', 'Event', 'Gift', 'Custom'],
    default: 'Custom'
  },
  
  deadline: {
    type: Date,
    validate: {
      validator: function(date) {
        return !date || date > new Date();
      },
      message: 'Deadline must be in the future'
    }
  },
  
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  members: [memberSchema],
  
  invitations: [invitationSchema],
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  isPublic: {
    type: Boolean,
    default: false
  },
  
  transactions: [transactionSchema],
  
  settings: {
    allowMemberInvites: {
      type: Boolean,
      default: false // Only admins can invite by default
    },
    requireApproval: {
      type: Boolean,
      default: false // New members don't need approval by default
    },
    minContribution: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
});

// Virtual for progress percentage
groupPiggyBankSchema.virtual('progressPercentage').get(function() {
  return Math.min((this.currentAmount / this.targetAmount) * 100, 100);
});

// Virtual for remaining amount
groupPiggyBankSchema.virtual('remainingAmount').get(function() {
  return Math.max(this.targetAmount - this.currentAmount, 0);
});

// Virtual for goal achieved status
groupPiggyBankSchema.virtual('isGoalAchieved').get(function() {
  return this.currentAmount >= this.targetAmount;
});

// Virtual for active members count
groupPiggyBankSchema.virtual('activeMembersCount').get(function() {
  return this.members.filter(member => member.isActive).length;
});

// Virtual for total contributors
groupPiggyBankSchema.virtual('totalContributors').get(function() {
  return this.members.filter(member => member.contributedAmount > 0).length;
});

// Generate unique invitation code
groupPiggyBankSchema.methods.generateInviteCode = function() {
  return crypto.randomBytes(16).toString('hex');
};

// Create invitation
groupPiggyBankSchema.methods.createInvitation = function(createdByUserId, expiresInDays = 7) {
  const inviteCode = this.generateInviteCode();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + expiresInDays);
  
  const invitation = {
    inviteCode,
    createdBy: createdByUserId,
    expiresAt,
    isActive: true,
    usedBy: []
  };
  
  this.invitations.push(invitation);
  return invitation;
};

// Add member to group
groupPiggyBankSchema.methods.addMember = function(userId, role = 'member') {
  // Check if user is already a member
  const existingMember = this.members.find(member => 
    member.userId.toString() === userId.toString()
  );
  
  if (existingMember) {
    if (!existingMember.isActive) {
      existingMember.isActive = true;
      return { success: true, message: 'Member reactivated' };
    }
    return { success: false, message: 'User is already a member' };
  }
  
  this.members.push({
    userId,
    role,
    joinedAt: new Date(),
    contributedAmount: 0,
    isActive: true
  });
  
  return { success: true, message: 'Member added successfully' };
};

// Remove member from group
groupPiggyBankSchema.methods.removeMember = function(userId) {
  const member = this.members.find(member => 
    member.userId.toString() === userId.toString()
  );
  
  if (member) {
    member.isActive = false;
    return { success: true, message: 'Member removed' };
  }
  
  return { success: false, message: 'Member not found' };
};

// Check if user is admin
groupPiggyBankSchema.methods.isAdmin = function(userId) {
  const member = this.members.find(member => 
    member.userId.toString() === userId.toString() && member.isActive
  );
  return member && member.role === 'admin';
};

// Check if user is member
groupPiggyBankSchema.methods.isMember = function(userId) {
  const member = this.members.find(member => 
    member.userId.toString() === userId.toString() && member.isActive
  );
  return !!member;
};

// Include virtuals in JSON output
groupPiggyBankSchema.set('toJSON', { virtuals: true });

// Create indexes
groupPiggyBankSchema.index({ createdBy: 1, isActive: 1 });
groupPiggyBankSchema.index({ 'members.userId': 1 });
groupPiggyBankSchema.index({ 'invitations.inviteCode': 1 });
groupPiggyBankSchema.index({ createdAt: -1 });
groupPiggyBankSchema.index({ deadline: 1 });

const GroupPiggyBank = mongoose.models.GroupPiggyBank || mongoose.model('GroupPiggyBank', groupPiggyBankSchema);

export default GroupPiggyBank;