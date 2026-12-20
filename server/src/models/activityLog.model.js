const mongoose = require("mongoose")

const activityLogSchema = new mongoose.Schema(
  {
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, enum: ['created', 'updated', 'status_changed'], required: true },
    changes: { type: Object, default: {} },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const activityLogModel = mongoose.model('ActivityLog', activityLogSchema)
module.exports = activityLogModel