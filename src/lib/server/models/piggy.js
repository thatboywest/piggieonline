import mongoose from 'mongoose';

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
  date: {
    type: Date,
    default: Date.now
  }
}, { _id: true });

const piggyBankSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Piggy bank name is required'],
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
    enum: ['Vacation', 'Emergency Fund', 'New Gadget', 'Education', 'House', 'Car', 'Custom'],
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
    maxlength: [200, 'Description cannot exceed 200 characters']
  },
  
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  transactions: [transactionSchema]
}, {
  timestamps: true
});

// Virtual for progress percentage
piggyBankSchema.virtual('progressPercentage').get(function() {
  return Math.min((this.currentAmount / this.targetAmount) * 100, 100);
});

// Virtual for remaining amount
piggyBankSchema.virtual('remainingAmount').get(function() {
  return Math.max(this.targetAmount - this.currentAmount, 0);
});

// Virtual for goal achieved status
piggyBankSchema.virtual('isGoalAchieved').get(function() {
  return this.currentAmount >= this.targetAmount;
});

// Include virtuals in JSON output
piggyBankSchema.set('toJSON', { virtuals: true });

// Create indexes
piggyBankSchema.index({ userId: 1, isActive: 1 });
piggyBankSchema.index({ createdAt: -1 });

const PiggyBank = mongoose.models.PiggyBank || mongoose.model('PiggyBank', piggyBankSchema);
export default PiggyBank;