function formatTimestamp(iso) {
  return new Date(iso).toLocaleString();
}

const BADGE_STYLES = {
  note: 'bg-slate-100 text-slate-600',
  url: 'bg-indigo-100 text-indigo-600',
};

export function ItemsList({ items, isLoading, error }) {
  if (isLoading) return <p className="text-sm text-slate-500">Loading saved items...</p>;
  if (error) return <p className="rounded-md bg-red-50 px-2.5 py-1.5 text-sm text-red-700">Failed to load items: {error}</p>;

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center">
        <p className="text-sm text-slate-500">No items saved yet — add a note or URL above to get started.</p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li
          key={item.id}
          className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium uppercase tracking-wide ${BADGE_STYLES[item.sourceType]}`}>
              {item.sourceType}
            </span>
            <span className="text-xs text-slate-400">{formatTimestamp(item.createdAt)}</span>
          </div>
          {item.sourceType === 'url' ? (
            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-medium text-indigo-600 hover:underline"
            >
              {item.title || item.sourceUrl}
            </a>
          ) : null}
          <p className="mt-1 line-clamp-3 text-sm text-slate-600">{item.rawContent}</p>
        </li>
      ))}
    </ul>
  );
}
