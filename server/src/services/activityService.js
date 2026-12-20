const ActivityLog = require("../models/activityLog.model")

exports.log = (task, user, action, changes = {}) =>
    ActivityLog.create({task, user, action, changes})

exports.list = (task) => ActivityLog.find({task}).sort({createdAt: -1})