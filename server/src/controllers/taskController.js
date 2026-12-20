const asyncHandler = require("../utils/asyncHandler.utils")
const service = require("../services/taskService")

exports.create = asyncHandler(async (req, res)=> {
    const data = await service.create(req.user, req.params.projectId, req.body)
    res.status(201).json({ success: true, data })
})

exports.list = asyncHandler(async (req, res)=>{
    const { items, meta } = await service.list(req.user, req.params.projectId, req.query)
    res.json({ success: true, data: items, meta })
})

exports.get = asyncHandler(async (req, res)=>{
    res.json({ success: true, data: await service.get(req.user, req.params.id )})
})

exports.update = asyncHandler(async (req, res)=> {
    res.json({ success: true, data: await service.update(req.user, req.params.id, req.body)})
})

exports.updateStatus = asyncHandler(async (req, res)=> {
    res.json({
        success: true,
        data: await service.updateStatus(req.user, req.params.id, req.body.status),
    })
})

exports.remove = asyncHandler(async (req, res)=>{
    await service.remove(req.user, req.params.id)
    res.json({ success: true, data: { message: 'Task deleted'}})
})

exports.activity = asyncHandler(async (req, res) => {
    res.json({ success: true, data: await service.activity(req.user, req.params.id)})
})