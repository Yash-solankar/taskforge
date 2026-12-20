const mongoose = require('mongoose')

const taskSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 1000 },
    type: { type: String, enum: ['task', 'bug'], default: 'task' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    status: { type: String, enum: ['todo', 'in-progress', 'completed'], default: 'todo' },
    deadline: Date,
    completedAt: Date,
  },
  { timestamps: true }
);

taskSchema.index({project: 1, status: 1, deadline: 1})

const taskModel = mongoose.model('Task', taskSchema)

module.exports = taskModel