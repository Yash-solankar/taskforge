const User = require('../models/user.model')
const ApiError = require('../utils/ApiError.utils')
const generateToken = require('../utils/generateToken.utils')

const publicUser = (u) => ({id: u._id, name: u.name, email: u.email})

exports.register = async ({name, email, password}) =>{
    if(await User.findOne({email})) throw new ApiError(409, 'Email already registered')
    const user = await User.create({
        name, email, password
    })
    return {
        token: generateToken(user._id), user: publicUser(user)
    }
}

exports.login = async ({ email, password}) =>{
    const user = await User.findOne({email}).select('+password')

    if(!user || !(await user.comparePassword(password))){
        throw new ApiError(401, 'Invalid email or password')
    }
    return {
        token: generateToken(user._id), user: publicUser(user)
    }
}

exports.updateMe = async (userId, {name}) => {
    const user = await User.findByIdAndUpdate(userId, {name}, {new: true, runValidators: true})
    return publicUser(user)
}