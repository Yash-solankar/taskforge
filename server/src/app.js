const express = require("express")
const cors = require("cors")
const helmet = require("helmet")
const morgan = require("morgan")
const { rateLimit } = require('express-rate-limit');
const routes = require("./routes/index.routes")
const notFound = require("./middleware/notFound.middleware")
const errorHandler = require("./middleware/errorHandler.middleware")
const { success } = require("zod")


const app = express()
app.set('trust proxy', 1);

app.use(helmet())
app.use(cors({origin: process.env.CLIENT_URL }))
app.use(express.json())
if(process.env.NODE_EVN !== 'test') app.use(morgan('dev'))

app.use(
    '/api/v1/auth',
    rateLimit({windowMs: 15 * 60 * 1000, max: process.env.NODE_ENV === 'test' ? 1000 : 50})
)

app.get('/api/health', (req, res)=> res.json({success: true, status: 'ok'}))
app.use('/api/v1', routes)

app.use(notFound)
app.use(errorHandler)

module.exports = app;