const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Contact phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      trim: true,
      enum: {
        values: ['Family', 'Work', 'Friend', 'Personal', 'Other'],
        message: '{VALUE} is not a valid category',
      },
      default: 'Other',
    },
    avatar: {
      type: String,
      trim: true,
      default: '',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient user contact queries and searches
contactSchema.index({ user: 1, name: 1 });
contactSchema.index({ user: 1, category: 1 });

const Contact = mongoose.model('Contact', contactSchema);

module.exports = Contact;
