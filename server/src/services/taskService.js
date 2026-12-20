const Task = require("../models/task.model")
const Project = require("../models/project.model")
const ActivityLog = require("../models/activityLog.model")
const ApiError = require("../utils/ApiError.utils")
const activity = require("./activityService")


const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const ensureProject = async (owner, id) => {
    const project = await Project.findOne({_id: id, owner})
    if(!project) {
        throw new ApiError(404, 'Project not found')
    }
    return project;
}

const findTask = async (owner, id) => {
    const task = await Task.findOne({_id: id, owner})
    if(!task){
        throw new ApiError(404, 'Task not found')
    }
    return task;
}

const SORTS = {
    deadline: { deadline: 1},
    '-deadline': { deadline: -1 },
    createdAt: { createdAt: 1 },
    '-createdAt': { createdAt: -1 },
}

exports.create = async (user, projectId, data) => {
    await ensureProject(user._id, projectId)
    const task = await Task.create({
        ...data,
        project: projectId,
        owner: user._id,
        completedAt: data.status === 'completed' ? new Date() : undefined,
    })
    await activity.log(task._id, user._id, 'created', { title: task.title })
    return task
}

exports.list = async (user, projectId, q) => {
  await ensureProject(user._id, projectId);

  const filter = { project: projectId, owner: user._id };
  for (const key of ['status', 'priority', 'type']) {
    if (q[key]) filter[key] = q[key];
  }
  if (q.search) filter.title = { $regex: escapeRegex(q.search), $options: 'i' };

  const page = Math.max(parseInt(q.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(q.limit) || 20, 1), 100);
  const sort = SORTS[q.sort] || SORTS['-createdAt'];

  const [items, total] = await Promise.all([
    Task.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Task.countDocuments(filter),
  ]);
  return { items, meta: { page, limit, total } };
};

exports.get = (user, id) => findTask(user._id, id)

exports.update = async (user, id, data) => {
  const task = await findTask(user._id, id)

  // Work out what really changed, for the activity log
  const changes = {};
  for (const [key, value] of Object.entries(data)) {
    const before = task[key]
    if (String(before ?? '') !== String(value ?? '')) {
      changes[key] = { from: before ?? null, to: value ?? null }
    }
  }
  if (!Object.keys(changes).length) return task

  task.set(data)
  if (changes.status) {
    task.completedAt = data.status === 'completed' ? new Date() : null
  }
  await task.save()
  await activity.log(task._id, user._id, changes.status ? 'status_changed' : 'updated', changes)
  return task
}

exports.updateStatus = (user, id, status) => exports.update(user, id, { status })

exports.remove = async (user, id) => {
  const task = await findTask(user._id, id)
  await ActivityLog.deleteMany({ task: task._id })
  await task.deleteOne()
}

exports.activity = async (user, id) => {
  await findTask(user._id, id)
  return activity.list(id)
}