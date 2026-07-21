import express from 'express';
import { readFile } from '../controllers/file.js';

const router = express.Router();

router.post('/', readFile);

export default router;
