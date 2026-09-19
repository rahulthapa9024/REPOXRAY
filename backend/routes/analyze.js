import express from 'express';
import {
    analyzeRepository,
    getDiagramHistory,
    deleteDiagramHistoryItem
} from '../controllers/analyze.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Protected: requires valid Clerk session
router.get('/history', requireAuth, getDiagramHistory);
router.delete('/history/:id', requireAuth, deleteDiagramHistoryItem);
router.post('/', analyzeRepository);

export default router;
