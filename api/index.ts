import { Router, Request, Response } from 'express';
import { nasaRouter } from './nasa';
import apodHandler from './apod';
import epicHandler from './epic';
import earthHandler from './earth';
import marsHandler from './mars';
import neoHandler from './neo';

export const apiRouter = Router();

// Mount nasaRouter at /nasa and directly at root for convenience
apiRouter.use('/nasa', nasaRouter);

apiRouter.get('/status', (req: Request, res: Response) => {
  const apiKey = process.env.NASA_API_KEY;
  const isConfigured = Boolean(apiKey && typeof apiKey === 'string' && apiKey.trim().length > 0);
  res.json({
    service: 'NASA Open APIs',
    configured: isConfigured,
    endpoints: ['apod', 'epic', 'earth', 'mars', 'neo'],
  });
});

apiRouter.get('/apod', (req: Request, res: Response) => apodHandler(req, res));
apiRouter.get('/epic', (req: Request, res: Response) => epicHandler(req, res));
apiRouter.get('/earth', (req: Request, res: Response) => earthHandler(req, res));
apiRouter.get('/mars', (req: Request, res: Response) => marsHandler(req, res));
apiRouter.get('/neo', (req: Request, res: Response) => neoHandler(req, res));

apiRouter.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

export default apiRouter;
