import { Router, type Request, type Response, type NextFunction } from 'express';
import type { QuestionsService } from './questions.service.js';

export function createQuestionAssetsRouter(questionsService: QuestionsService): Router {
  const router = Router();

  router.get('/:filename', (req: Request, res: Response, next: NextFunction) => {
    try {
      const { filePath, isSvg } = questionsService.resolveSafeAssetPath(req.params.filename);
      if (isSvg) {
        res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
        res.setHeader(
          'Content-Security-Policy',
          "default-src 'none'; style-src 'unsafe-inline'; sandbox"
        );
        res.setHeader('X-Content-Type-Options', 'nosniff');
      }
      res.sendFile(filePath);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
