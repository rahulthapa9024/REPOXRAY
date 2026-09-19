import express from 'express';
import { analyzeCodeQuality, getQualityHistory } from '../controllers/quality.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Protected routes requiring Clerk session
router.get('/history', requireAuth, getQualityHistory);
router.post('/', requireAuth, analyzeCodeQuality);

export default router;
