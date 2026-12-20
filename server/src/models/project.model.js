const mongoose = require("mongoose")

const projectSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 100
    },
    description: {
        type: String,
        trim: true,
        maxlength: 500
    },
}, {timestamps: true})

//user cannot have 2 projects with the same name
projectSchema.index({owner: 1, name: 1}, {unique: true})

const projectModel = mongoose.model('Project', projectSchema)

module.exports = projectModel