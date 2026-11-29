import http from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const VERSION = '1.0.0';
const SEED = JSON.parse(readFileSync(new URL('./seed.json', import.meta.url), 'utf8'));
const wait = milliseconds => new Promise(resolveWait => setTimeout(resolveWait, milliseconds));
const snapshot = value => structuredClone(value);
const summary = ({ id, title, customer, status, createdAt }) =>
  ({ id, title, customer, status, createdAt });

function isLocalOrigin(origin) {
  try {
    const url = new URL(origin);
    return ['http:', 'https:'].includes(url.protocol)
      && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  } catch {
    return false;
  }
}

function setHeaders(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Vary', 'Origin');
  if (req.headers.origin && isLocalOrigin(req.headers.origin)) {
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, PATCH, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
}

function json(res, status, value) {
  res.writeHead(status);
  res.end(JSON.stringify(value));
}

function error(res, status, code, message) {
  json(res, status, { error: { code, message } });
}

async function readJson(req) {
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > 16_384) throw new Error('BODY_TOO_LARGE');
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new Error('INVALID_JSON');
  }
}

const HOME = `<!doctype html>
<html lang="fa" dir="rtl"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>RequestDesk API fixture</title>
<style>body{font:17px/1.9 system-ui,sans-serif;max-width:680px;margin:56px auto;padding:20px;background:#f6f8fa;color:#17263b}main{background:white;padding:30px;border-radius:18px;border:1px solid #dbe3eb}h1{font-size:26px}code,a{direction:ltr;unicode-bidi:isolate}button{font:inherit;cursor:pointer;padding:10px 18px;border:0;border-radius:8px;background:#174a73;color:white}p{margin:16px 0}.small{font-size:14px;color:#526375}output{display:block;margin-top:16px}</style>
<main><h1>API آماده است</h1>
<p>این صفحه ابزار آزمایش سرویس است. رابط کاربری پروژه را خودتان می‌سازید.</p>
<p><a href="/api/health">وضعیت سرویس</a> · <a href="/api/requests">داده‌های فهرست</a></p>
<p>دکمه زیر همه ذخیره‌ها را پاک می‌کند، داده اولیه را برمی‌گرداند و خطای اولین ذخیره <code>R102</code> را دوباره فعال می‌کند. هنگام اجرای درخواست از آن استفاده نکنید.</p>
<button id="reset" type="button">بازگرداندن داده آزمایشی</button><output id="result" aria-live="polite"></output>
<p class="small">RequestDesk fixture ${VERSION} · داده‌ها ساختگی‌اند. هیچ پیام واقعی ارسال نمی‌شود.</p></main>
<script>document.querySelector('#reset').addEventListener('click',async()=>{const b=document.querySelector('#reset'),o=document.querySelector('#result');b.disabled=true;try{const r=await fetch('/api/reset',{method:'POST'});if(!r.ok)throw Error();o.textContent='داده‌ها بازگردانده شدند. صفحه برنامه خود را تازه کنید.';}catch{o.textContent='بازگردانی انجام نشد. اجرای سرویس را بررسی کنید.';}finally{b.disabled=false;}});</script></html>`;

export function createFixtureServer() {
  let records = snapshot(SEED);
  let hasFailedR102 = false;
  let savedCount = 0;

  return http.createServer(async (req, res) => {
    setHeaders(req, res);
    const pathname = new URL(req.url, 'http://127.0.0.1').pathname;

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }
    if (req.method === 'GET' && pathname === '/') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.writeHead(200);
      res.end(HOME);
      return;
    }
    if (req.method === 'GET' && pathname === '/api/health') {
      json(res, 200, { ok: true });
      return;
    }
    if (req.method === 'POST' && pathname === '/api/reset') {
      records = snapshot(SEED);
      hasFailedR102 = false;
      savedCount = 0;
      json(res, 200, { ok: true });
      return;
    }
    if (req.method === 'GET' && pathname === '/api/requests') {
      const result = records.map(summary);
      await wait(200);
      json(res, 200, { items: result });
      return;
    }

    const match = pathname.match(/^\/api\/requests\/(R\d+)$/);
    if (!match) {
      error(res, 404, 'NOT_FOUND', 'This endpoint does not exist.');
      return;
    }
    const record = records.find(item => item.id === match[1]);
    if (!record) {
      error(res, 404, 'REQUEST_NOT_FOUND', 'This request does not exist.');
      return;
    }
    if (req.method === 'GET') {
      const result = snapshot(record);
      await wait(record.id === 'R101' ? 1200 : record.id === 'R102' ? 150 : 250);
      json(res, 200, { item: result });
      return;
    }
    if (req.method !== 'PATCH') {
      res.setHeader('Allow', 'GET, PATCH, OPTIONS');
      error(res, 405, 'METHOD_NOT_ALLOWED', 'Use GET or PATCH for a request.');
      return;
    }
    if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      error(res, 415, 'JSON_REQUIRED', 'Send Content-Type: application/json.');
      return;
    }

    let input;
    try {
      input = await readJson(req);
    } catch (cause) {
      error(res, cause.message === 'BODY_TOO_LARGE' ? 413 : 400,
        cause.message, 'Send a valid JSON body of at most 16 KiB.');
      return;
    }
    if (!input || typeof input !== 'object' || Array.isArray(input)
      || Object.keys(input).some(key => !['status', 'reply'].includes(key))
      || !['new', 'resolved'].includes(input.status)
      || typeof input.reply !== 'string'
      || input.reply.length > 2000) {
      error(res, 422, 'INVALID_FIELDS', 'Send status (new or resolved) and reply (a string of at most 2000 characters), with no other fields.');
      return;
    }
    if (input.status === 'resolved' && input.reply.trim().length === 0) {
      error(res, 422, 'NOTE_REQUIRED', 'A nonblank handling note is required to resolve a request.');
      return;
    }

    await wait(1000);
    if (record.id === 'R102' && !hasFailedR102) {
      hasFailedR102 = true;
      error(res, 503, 'TEMPORARY_FAILURE', 'The save was not applied. Retry the same request.');
      return;
    }
    savedCount += 1;
    record.status = input.status;
    record.reply = input.reply;
    record.updatedAt = new Date(Date.parse('2026-11-01T12:00:00.000Z') + savedCount * 1000).toISOString();
    json(res, 200, { item: snapshot(record) });
  });
}

const invokedDirectly = process.argv[1]
  && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (invokedDirectly) {
  const port = Number(process.env.REQUESTDESK_PORT || 4177);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error('REQUESTDESK_PORT must be an integer between 1 and 65535.');
    process.exitCode = 1;
  } else {
    const server = createFixtureServer();
    server.on('error', cause => {
      console.error(`Cannot start RequestDesk fixture: ${cause.message}`);
      process.exitCode = 1;
    });
    server.listen(port, '127.0.0.1', () => {
      console.log(`RequestDesk fixture ${VERSION}: http://127.0.0.1:${port}`);
      console.log('No dependencies or API keys. Data is held in memory until reset/restart.');
    });
  }
}
