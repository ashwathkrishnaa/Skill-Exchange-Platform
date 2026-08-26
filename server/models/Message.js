const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  exchangeId: { type: mongoose.Schema.Types.ObjectId, ref: 'ExchangeRequest', required: true },
  senderId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // null = system message
  type:       { type: String, enum: ['text','system','resource'], default: 'text' },
  content:    { type: String, required: true },
  resourceUrl:{ type: String, default: '' },
  read:       { type: Boolean, default: false },
}, { timestamps: true });

messageSchema.index({ exchangeId: 1, createdAt: 1 });

module.exports = mongoose.model('Message', messageSchema);
