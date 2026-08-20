import { useState } from 'react';
import { api } from '../api/client.js';

export function useIngest(onIngested) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const submitNote = async (content) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const data = await api.ingestNote(content);
      onIngested?.(data.item);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitUrl = async (url) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const data = await api.ingestUrl(url);
      onIngested?.(data.item);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return { submitNote, submitUrl, isSubmitting, error };
}
