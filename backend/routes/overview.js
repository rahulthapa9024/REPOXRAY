import express from 'express';
import { getRepoOverview, getRepoHistory } from '../controllers/overview.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Protected: requires valid Clerk session
router.get('/history', requireAuth, getRepoHistory);
router.post('/', requireAuth, getRepoOverview);

export default router;
