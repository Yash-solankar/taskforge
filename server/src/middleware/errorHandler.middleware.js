const {ZodError} = require("zod");

module.exports = (err,req,res,next)=>{
    let status = err.statusCode || 500;
    let message = err.message || 'Server error';
    let errors;

    if(err instanceof ZodError){
        status = 400;
        message = 'Validation failed';
        errors = err.issues.map((i)=> ({ field: i.path.join('.'), message: i.message}));
    } else if (err.name === 'ValidationError'){
        status = 400;
        message = 'Validation failed';
        errors = Object.values(err.errors).map((e)=> ({field: e.path, message: e.message}));
    } else if (err.code === 11000){
        status = 409;
        message = `Duplicate value for: ${Object.keys(err.keyValue).join(', ')}`
    } else if (err.name === 'CastError') {
        status = 400;
        message = `Invalid ${err.path}`;
    } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError'){
        status = 401;
        message = 'Invalid or expired token'
    }

    if(status === 500) console.error(err);
    if(status === 500 && process.env.NODE_ENV === 'production') message = 'Internal server error';

    res.status(status).json({
        success: false, message, errors
    })
};