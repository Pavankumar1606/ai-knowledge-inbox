import { useState } from 'react';
import { useAskQuestion } from '../hooks/useQuery.js';
import { AnswerDisplay } from './AnswerDisplay.jsx';

export function QueryPanel() {
  const [question, setQuestion] = useState('');
  const { ask, result, isLoading, error } = useAskQuestion();

  const handleSubmit = (event) => {
    event.preventDefault();
    if (question.trim()) ask(question.trim());
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about your saved content..."
          className="flex-1 rounded-md border border-slate-300 p-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
        <button
          type="submit"
          disabled={isLoading || !question.trim()}
          className="shrink-0 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isLoading ? 'Asking...' : 'Ask'}
        </button>
      </form>

      <AnswerDisplay result={result} isLoading={isLoading} error={error} />
    </div>
  );
}
