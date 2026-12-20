const asyncHandler = require("../utils/asyncHandler.utils")
const service = require("../services/projectService")


exports.create = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await service.create(req.user._id, req.body) })
})

exports.list = asyncHandler(async (req, res) => {
  const { items, meta } = await service.list(req.user._id, req.query)
  res.json({ success: true, data: items, meta })
})

exports.get = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.get(req.user._id, req.params.id) })
})

exports.update = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.update(req.user._id, req.params.id, req.body) })
})

exports.remove = asyncHandler(async (req, res) => {
  await service.remove(req.user._id, req.params.id)
  res.json({ success: true, data: { message: 'Project deleted' } })
})