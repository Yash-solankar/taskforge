const router = require("express").Router()
const ctrl = require("../controllers/taskController")
const validate = require("../middleware/validate.middleware")
const { protect } = require("../middleware/auth.middleware")
const { updateTaskSchema, statusSchema } = require("../validators/task.schema")

router.use(protect)

router.route('/:id').get(ctrl.get).put(validate(updateTaskSchema), ctrl.update).delete(ctrl.remove);
router.patch('/:id/status', validate(statusSchema), ctrl.updateStatus);
router.get('/:id/activity', ctrl.activity);

module.exports = router;