import express from 'express';
import { checkAuth, syncUser } from '../controllers/auth.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/check', checkAuth);
router.post('/sync-user', requireAuth, syncUser);

export default router;
