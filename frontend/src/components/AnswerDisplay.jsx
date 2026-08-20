function LoadingDots() {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-slate-500">
      <span className="flex gap-1">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-400 [animation-delay:-0.3s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-400 [animation-delay:-0.15s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-400" />
      </span>
      Thinking...
    </span>
  );
}

export function AnswerDisplay({ result, isLoading, error }) {
  if (isLoading) return <div className="mt-4"><LoadingDots /></div>;
  if (error) return <p className="mt-4 rounded-md bg-red-50 px-2.5 py-1.5 text-sm text-red-700">Failed to get an answer: {error}</p>;
  if (!result) return null;

  return (
    <div className="mt-4 space-y-3">
      <div className="rounded-lg border border-indigo-100 bg-indigo-50/70 p-3.5">
        <p className="text-sm leading-relaxed text-slate-800">{result.answer}</p>
      </div>

      {result.sources.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Sources</h3>
          <ul className="space-y-2">
            {result.sources.map((source, index) => (
              <li
                key={`${source.itemId}-${index}`}
                className="rounded-md border border-slate-200 bg-white p-2.5 text-xs transition-colors hover:border-slate-300"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-medium text-slate-600">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-semibold text-indigo-600">
                      {index + 1}
                    </span>
                    <span className="truncate">
                      {source.sourceType === 'url' ? source.title || source.sourceUrl : 'Note'}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full bg-slate-100 px-1.5 py-0.5 text-slate-500">
                    {source.score}
                  </span>
                </div>
                <p className="text-slate-600">{source.snippet}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
