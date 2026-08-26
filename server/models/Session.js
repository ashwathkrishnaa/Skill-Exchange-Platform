const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  exchangeId:  { type: mongoose.Schema.Types.ObjectId, ref: 'ExchangeRequest', required: true },
  teacherId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  learnerId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skill:       { type: String, required: true },
  title:       { type: String, required: true },
  objective:   { type: String, default: '' },
  date:        { type: Date, required: true },
  startTime:   { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  endTime:     { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  duration:    { type: Number, required: true },  // minutes
  meetingMode: { type: String, enum: ['Online','In-person','Either'], default: 'Online' },
  meetingLink: { type: String, default: '' },
  location:    { type: String, default: '' },     // public place only
  agenda:      { type: String, default: '' },
  notes:       { type: String, default: '' },
  status: {
    type: String,
    enum: ['Pending','Confirmed','In Progress','Completed','Cancelled','Reschedule Requested'],
    default: 'Pending',
  },
  rescheduleProposedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rescheduleDate:       { type: Date },
  rescheduleStartTime:  { type: String },
  rescheduleEndTime:    { type: String },
}, { timestamps: true });

sessionSchema.index({ exchangeId: 1 });
sessionSchema.index({ teacherId: 1, date: 1 });
sessionSchema.index({ learnerId: 1, date: 1 });

module.exports = mongoose.model('Session', sessionSchema);
