import { Router } from 'express';
import { handleListItems } from '../controllers/items.controller.js';

export const itemsRouter = Router();

itemsRouter.get('/items', handleListItems);
