import { useState } from 'react';
import { useIngest } from '../hooks/useIngest.js';

export function AddItemForm({ onIngested }) {
  const [mode, setMode] = useState('note');
  const [noteText, setNoteText] = useState('');
  const [urlText, setUrlText] = useState('');
  const { submitNote, submitUrl, isSubmitting, error } = useIngest(onIngested);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (mode === 'note') {
      const ok = await submitNote(noteText.trim());
      if (ok) setNoteText('');
    } else {
      const ok = await submitUrl(urlText.trim());
      if (ok) setUrlText('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 inline-flex rounded-lg bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setMode('note')}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            mode === 'note' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Note
        </button>
        <button
          type="button"
          onClick={() => setMode('url')}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            mode === 'url' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          URL
        </button>
      </div>

      {mode === 'note' ? (
        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Paste or type a note..."
          rows={4}
          className="w-full resize-none rounded-md border border-slate-300 p-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      ) : (
        <input
          type="url"
          value={urlText}
          onChange={(e) => setUrlText(e.target.value)}
          placeholder="https://example.com/article"
          className="w-full rounded-md border border-slate-300 p-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      )}

      {error && (
        <p className="mt-2 rounded-md bg-red-50 px-2.5 py-1.5 text-sm text-red-700">{error}</p>
      )}

      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs text-slate-400">
          {mode === 'note' ? 'Plain text, saved as-is.' : "We'll fetch and read the page's content."}
        </p>
        <button
          type="submit"
          disabled={isSubmitting || (mode === 'note' ? !noteText.trim() : !urlText.trim())}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isSubmitting ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
}
