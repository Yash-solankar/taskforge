const Project = require("../models/project.model")
const Task = require("../models/task.model")
const ActivityLog = require("../models/activityLog.model")
const ApiError = require("../utils/ApiError.utils")


const findOwned = async (owner, id) => {
  const project = await Project.findOne({ _id: id, owner })
  if (!project) throw new ApiError(404, 'Project not found')
  return project
}

exports.create = (owner, data) => Project.create({ ...data, owner })

exports.list = async (owner, { page = 1, limit = 12 }) => {
  page = Math.max(parseInt(page) || 1, 1)
  limit = Math.min(Math.max(parseInt(limit) || 12, 1), 50)
  const [items, total] = await Promise.all([
    Project.find({ owner }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Project.countDocuments({ owner }),
  ])
  return { items, meta: { page, limit, total } }
}

exports.get = (owner, id) => findOwned(owner, id)

exports.update = async (owner, id, data) => {
  const project = await findOwned(owner, id)
  project.set(data)
  return project.save()
}

exports.remove = async (owner, id) => {
  const project = await findOwned(owner, id)
  const taskIds = await Task.find({ project: id }).distinct('_id')
  await ActivityLog.deleteMany({ task: { $in: taskIds } })
  await Task.deleteMany({ project: id })
  await project.deleteOne()
}