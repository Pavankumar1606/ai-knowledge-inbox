const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const message = body?.error?.message || `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, body?.error?.details);
  }

  return body;
}

export const api = {
  listItems: () => request('/items'),
  ingestNote: (content) => request('/ingest', { method: 'POST', body: JSON.stringify({ type: 'note', content }) }),
  ingestUrl: (url) => request('/ingest', { method: 'POST', body: JSON.stringify({ type: 'url', url }) }),
  askQuestion: (question) => request('/query', { method: 'POST', body: JSON.stringify({ question }) }),
};

export { ApiError };
