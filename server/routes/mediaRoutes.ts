import { Router } from 'express';
import {
  browserInspectPageController,
  healthCheckController,
  inspectMediaController,
  streamMediaController,
  youtubeSearchController,
} from '../controllers/mediaController.ts';

export const mediaRouter = Router();

mediaRouter.get('/health', healthCheckController);
mediaRouter.post('/media/inspect', inspectMediaController);
mediaRouter.post('/browser/inspect-page', browserInspectPageController);
mediaRouter.get('/media/stream', streamMediaController);
mediaRouter.get('/youtube/search', youtubeSearchController);
