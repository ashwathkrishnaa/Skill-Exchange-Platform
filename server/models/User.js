const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  category:    { type: String, required: true },
  level:       { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], required: true },
  description: { type: String, default: '' },
  yearsExp:    { type: Number, default: 0 },
});

const availabilitySlotSchema = new mongoose.Schema({
  day:       { type: String, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'], required: true },
  startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  endTime:   { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
}, { _id: false });

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  bio:      { type: String, default: '' },
  avatar:   { type: String, default: '' },

  offeredSkills:  [skillSchema],
  desiredSkills:  [skillSchema],

  learningStyle:   { type: String, enum: ['Project-based','Theory-first','Hands-on','Discussion','Visual'], default: 'Hands-on' },
  sessionDuration: { type: Number, enum: [15,30,45,60,90], default: 60 },
  meetingMode:     { type: String, enum: ['Online','In-person','Either'], default: 'Either' },
  timezone:        { type: String, default: 'UTC' },
  availability:    [availabilitySlotSchema],

  reputation: {
    teaching:      { type: Number, default: 0, min: 0, max: 5 },
    communication: { type: Number, default: 0, min: 0, max: 5 },
    reliability:   { type: Number, default: 0, min: 0, max: 5 },
    knowledge:     { type: Number, default: 0, min: 0, max: 5 },
    collaboration: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount:   { type: Number, default: 0 },
  },

  timeCredits: { type: Number, default: 0 },
  badges:      [{ type: String }],
  reviewers:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

  notifications: [{
    type:      { type: String },
    message:   { type: String },
    read:      { type: Boolean, default: false },
    relatedId: { type: mongoose.Schema.Types.ObjectId },
    createdAt: { type: Date, default: Date.now },
  }],

}, { timestamps: true });

userSchema.index({ 'offeredSkills.name': 1 });
userSchema.index({ 'desiredSkills.name': 1 });

module.exports = mongoose.model('User', userSchema);
