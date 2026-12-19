const asyncHandler = require("../utils/asyncHandler.utils")
const authService = require("../services/authService")


exports.register = asyncHandler(async (req, res)=>{
    res.status(201).json({
        success: true,
        data: await authService.register(req.body)
    })
})

exports.login = asyncHandler(async (req, res)=>{
    res.json({
        success: true,
        data: await authService.login(req.body)
    })
})

exports.me = asyncHandler(async (req, res)=>{
    const { _id, name, email } = req.user;
    res.json({
        success: true,
        data: {id: _id, name, email}
    })
})

exports.updateMe = asyncHandler(async (req, res)=>{
    res.json({
        success: true,
        data: await authService.updateMe(req.user._id, req.body)
    })
})