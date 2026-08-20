import { useCallback } from 'react';
import { AddItemForm } from './components/AddItemForm.jsx';
import { ItemsList } from './components/ItemsList.jsx';
import { QueryPanel } from './components/QueryPanel.jsx';
import { useItems } from './hooks/useItems.js';

export default function App() {
  const { items, isLoading, error, refresh } = useItems();

  const handleIngested = useCallback(() => {
    refresh();
  }, [refresh]);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <header className="mb-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-semibold text-white">
            AI
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">AI Knowledge Inbox</h1>
            <p className="text-sm text-slate-500">Save notes and URLs, then ask questions over everything you've saved.</p>
          </div>
        </header>

        <div className="space-y-6">
          <section>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Add content</h2>
            <AddItemForm onIngested={handleIngested} />
          </section>

          <section>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Ask a question</h2>
            <QueryPanel />
          </section>

          <section>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Saved items <span className="text-slate-300">({items.length})</span>
            </h2>
            <ItemsList items={items} isLoading={isLoading} error={error} />
          </section>
        </div>
      </div>
    </div>
  );
}
