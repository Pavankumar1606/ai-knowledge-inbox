import { useState } from 'react';
import { api } from '../api/client.js';

export function useAskQuestion() {
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const ask = async (question) => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await api.askQuestion(question);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return { ask, result, isLoading, error };
}
