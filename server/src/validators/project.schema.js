const {z} = require("zod")

const deadline = z.union([z.null(), z.coerce.date()]).optional()


exports.createProjectSchema = z.object({
    name: z.string().trim().min(3).max(100),
    description: z.string().trim().max(500).optional(),
    deadline,
})

exports.updateProjectSchema = exports.createProjectSchema.partial()