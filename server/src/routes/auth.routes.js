const router = require("express").Router()
const ctrl = require("../controllers/auth.controllers")
const validate = require("../middleware/validate.middleware")
const {protect} = require("../middleware/auth.middleware")
const { registerSchema, loginSchema, updateMeSchema } = require("../validators/auth.schema")


router.post("/register", validate(registerSchema), ctrl.register)
router.post("/login", validate(loginSchema), ctrl.login)
router.get("/me", protect, ctrl.me)
router.put("/me", protect, validate(updateMeSchema), ctrl.updateMe)


module.exports = router