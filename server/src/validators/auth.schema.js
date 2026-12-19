const { z } = require('zod');

exports.registerSchema = z.object({
    name: z.string().trim().min(2).max(50),
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(8).max(100),
})

exports.loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

exports.updateMeSchema = z.object({ name: z.string().trim().min(2).max(50) });