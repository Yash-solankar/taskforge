const Project = require("../models/project.model")
const Task = require("../models/task.model")

exports.stats = async (owner) => {
    const [totalProjects, byStatus, byPriority, overdue] = await Promise.all([
        Project.countDocuments({ owner }),
        Task.aggregate([{ $match: { owner } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
        Task.aggregate([{ $match: { owner } }, { $group: { _id: '$priority', count: { $sum: 1 } } }]),
        Task.countDocuments({ owner, deadline: { $lt: new Date() }, status: { $ne: 'completed' } }),
    ])

    const toMap = (arr, keys) =>
        keys.reduce((acc, k) => ({ ...acc, [k]: arr.find((x) => x._id === k)?.count || 0 }), {})

    const status = toMap(byStatus, ['todo', 'in-progress', 'completed'])
    const priority = toMap(byPriority, ['low', 'medium', 'high'])
    const totalTasks = status.todo + status['in-progress'] + status.completed

    return {
        totalProjects,
        totalTasks,
        completed: status.completed,
        pending: status.todo + status['in-progress'],
        overdue,
        byStatus: status,
        byPriority: priority,
    }
}