const jwt = require("jsonwebtoken")
const User = require("../models/user.model")
const ApiError = require("../utils/ApiError.utils")
const asyncHandler = require("../utils/asyncHandler.utils")

exports.protect = asyncHandler(async (req, res, next)=>{
    const header = req.headers.authorization;
    if(!header || !header.startsWith('Bearer ')) {
        throw new ApiError(401, 'Not authenticated')
    }

    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    const user = await User.findById(decoded.id)

    if(!user){
        throw new ApiError(401, 'User no longer exists')
    }
    req.user = user
    next()
})