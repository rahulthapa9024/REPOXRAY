import express from 'express';
import { getRepoOverview } from '../controllers/overview.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Protected: requires valid Clerk session
router.post('/', requireAuth, getRepoOverview);

export default router;
