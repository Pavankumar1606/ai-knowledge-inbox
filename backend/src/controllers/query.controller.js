import { answerQuestion } from '../services/query.service.js';

export async function handleQuery(req, res, next) {
  try {
    const { question } = req.validated;
    const result = await answerQuestion(question);

    req.log?.info?.({ question, sourceCount: result.sources.length }, 'Query answered');
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
