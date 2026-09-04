import express from 'express';
import { getAiMatches } from '../controllers/matchmakingController.js';

const matchmakingRouter = express.Router();

matchmakingRouter.post('/find-matches', getAiMatches);

export default matchmakingRouter;