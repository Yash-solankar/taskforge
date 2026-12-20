const {z} = require("zod")

const deadline = z.union([z.null(), z.coerce.date()]).optional()

exports.createTaskSchema = z.object({
    title: z.string().trim().min(3).max(150),
    description: z.string().trim().max(1000).optional(),
    type: z.enum(['task', 'bug']).optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    status: z.enum(['todo', 'in-progress', 'completed']).optional(),
    deadline,
})

exports.updateTaskSchema = exports.createTaskSchema.partial()

exports.statusSchema = z.object({status: z.enum(['todo', 'in-progress', 'completed'])})