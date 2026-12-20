const router = require("express").Router()
const ctrl = require("../controllers/project.controller")
const taskCtrl = require("../controllers/taskController")
const validate = require("../middleware/validate.middleware")
const {protect} = require("../middleware/auth.middleware")
const {createProjectSchema, updateProjectSchema} = require("../validators/project.schema")
const { createTaskSchema } = require("../validators/task.schema")

router.use(protect)

router
    .route('/')
    .post(validate(createProjectSchema), ctrl.create)
    .get(ctrl.list)

router
    .route('/:id')
    .get(ctrl.get)
    .put(validate(updateProjectSchema), ctrl.update)
    .delete(ctrl.remove)

router
    .route("/:projectId/tasks")
    .post(validate(createTaskSchema), taskCtrl.create)
    .get(taskCtrl.list)

module.exports = router