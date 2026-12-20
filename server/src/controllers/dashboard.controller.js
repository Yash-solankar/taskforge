const asyncHandler = require("../utils/asyncHandler.utils")
const service = require("../services/dashboardService")

exports.stats = asyncHandler(async (req, res)=>{
    res.json({ success: true, data: await service.stats(req.user._id)})
})