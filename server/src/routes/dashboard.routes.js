const router = require("express").Router()
const { protect } = require("../middleware/auth.middleware")
const ctrl = require("../controllers/dashboard.controller")

router.get("/stats", protect, ctrl.stats)

module.exports = router