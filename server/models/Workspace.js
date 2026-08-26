const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String, default: '' },
  status:      { type: String, enum: ['Todo','In Progress','Done'], default: 'Todo' },
  assignedTo:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  dueDate:     { type: Date },
  notes:       { type: String, default: '' },
}, { timestamps: true });

const goalSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String, default: '' },
  skill:       { type: String, default: '' },
  targetLevel: { type: String, enum: ['Beginner','Intermediate','Advanced','Expert'], default: 'Intermediate' },
  progress:    { type: Number, default: 0, min: 0, max: 100 },
  deadline:    { type: Date },
  status:      { type: String, enum: ['Not Started','In Progress','Completed'], default: 'Not Started' },
}, { timestamps: true });

const noteSchema = new mongoose.Schema({
  content:   { type: String, required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const resourceSchema = new mongoose.Schema({
  title:     { type: String, required: true },
  url:       { type: String, default: '' },
  type:      { type: String, enum: ['link','file','video','article'], default: 'link' },
  addedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const workspaceSchema = new mongoose.Schema({
  exchangeId: { type: mongoose.Schema.Types.ObjectId, ref: 'ExchangeRequest', required: true, unique: true },
  memberA:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  memberB:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:      { type: String, required: true },
  skillA:     { type: String, default: '' }, // what memberA teaches
  skillB:     { type: String, default: '' }, // what memberB teaches
  goals:      [goalSchema],
  tasks:      [taskSchema],
  notes:      [noteSchema],
  resources:  [resourceSchema],
}, { timestamps: true });

workspaceSchema.index({ memberA: 1 });
workspaceSchema.index({ memberB: 1 });

module.exports = mongoose.model('Workspace', workspaceSchema);
