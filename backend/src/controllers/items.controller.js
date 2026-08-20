import { listItems } from '../db/itemsRepository.js';

export function handleListItems(req, res, next) {
  try {
    const items = listItems();
    res.status(200).json({ items });
  } catch (error) {
    next(error);
  }
}
