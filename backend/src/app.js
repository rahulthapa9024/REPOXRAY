import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import analyzeRouter from '../routes/analyze.js';
import fileRouter from '../routes/file.js';
import authRouter from '../routes/auth.js';
import overviewRouter from '../routes/overview.js';
import qualityRouter from '../routes/quality.js';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';

dotenv.config();

const app = express();

app.use(cors());
app.use(morgan('dev'));

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests, please try again later.',
    standardHeaders: 'draft-8', // Inform client of limits
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  });

app.use(express.json());
app.use(limiter);

app.use(express.urlencoded({ extended: true }));

app.use('/api/analyze', analyzeRouter);
app.use('/api/file', fileRouter);
app.use('/api/auth', authRouter);
app.use('/api/overview', overviewRouter);
app.use('/api/quality', qualityRouter);

app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err);
    
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    res.status(statusCode).json({
        success: false,
        error: message
    });
});

export default app;
