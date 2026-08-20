import { JSDOM } from 'jsdom';
import { AppError } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';

const FETCH_TIMEOUT_MS = 10_000;

/**
 * Fetches a URL server-side and extracts readable text (script/style/nav/
 * footer stripped). Not a full readability pipeline - good enough for
 * article-shaped pages, not paywalled/JS-rendered ones. See README.
 */
export async function fetchUrlContent(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'AIKnowledgeInbox/1.0 (+local)' },
    });
  } catch (error) {
    logger.warn({ err: error, url }, 'Failed to fetch URL');
    throw AppError.badRequest(`Could not fetch URL: ${error.message}`);
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw AppError.badRequest(`URL returned HTTP ${response.status}`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/html') && !contentType.includes('text/plain')) {
    throw AppError.badRequest(`Unsupported content-type for URL ingestion: ${contentType || 'unknown'}`);
  }

  const html = await response.text();
  const dom = new JSDOM(html);
  const { document } = dom.window;

  document.querySelectorAll('script, style, nav, footer, header, noscript').forEach((el) => el.remove());

  const title = document.querySelector('title')?.textContent?.trim() || url;
  const text = document.body?.textContent?.replace(/\s+/g, ' ').trim() || '';

  if (!text) {
    throw AppError.badRequest('No readable text content found at URL');
  }

  return { title, text };
}
