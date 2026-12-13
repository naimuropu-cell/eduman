import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, renameSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { copyFields, demoSites, sections, themes } from './content.mjs';
import { directory, editorPage, publicPage, signIn } from './views.mjs';
import { schoolApp } from './school/controller.mjs';

const host = '127.0.0.1';
const port = Number(process.env.PORT || 4173);
const dataPath = resolve(process.env.YES_EDU_DATA_DIR || 'data');
const passwordMap = JSON.parse(process.env.YES_EDU_EDITOR_PASSWORDS || '{}');
const sessions = new Map();
const loginAttempts = new Map();
const inquiryAttempts = new Map();
const sessionMs = 8 * 60 * 60 * 1000;
const assets = {
  'school.css': 'text/css; charset=utf-8',
  'school.js': 'text/javascript; charset=utf-8',
  'site.css': 'text/css; charset=utf-8',
  'site.js': 'text/javascript; charset=utf-8',
  'demo-campus.jpg': 'image/jpeg',
};

function store(id, kind, value) {
  mkdirSync(dataPath, { recursive: true, mode: 0o700 });
  const file = resolve(dataPath, id + '.' + kind + '.json');
  if (value === undefined) return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
  const temp = file + '.' + randomBytes(6).toString('hex');
  writeFileSync(temp, JSON.stringify(value, null, 2), { mode: 0o600 });
  renameSync(temp, file);
}

function readSite(id) {
  return store(id, 'site') || store(id, 'registration') || (Object.hasOwn(demoSites, id) ? demoSites[id] : null);
}

function send(res, status, body, type = 'text/html; charset=utf-8', headers = {}) {
  res.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
    ...headers,
  });
  res.end(body);
}

function redirect(res, url, headers = {}) {
  send(res, 303, '', 'text/plain; charset=utf-8', { Location: url, ...headers });
}

async function form(req, limit) {
  if (!req.headers['content-type']?.startsWith('application/x-www-form-urlencoded')) throw new Error('Form required');
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error('Form too large');
    chunks.push(chunk);
  }
  return new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
}

function key(value) {
  return createHash('sha256').update(value).digest();
}

function limited(bucket, key, max) {
  const now = Date.now();
  for (const [oldKey, attempt] of bucket) {
    if (attempt.end < now) bucket.delete(oldKey);
  }
  const attempt = bucket.get(key) || { count: 0, end: now + 10 * 60 * 1000 };
  attempt.count += 1;
  bucket.set(key, attempt);
  return attempt.count > max;
}

function sessionFor(req, id) {
  const cookies = req.headers.cookie || '';
  const token = cookies.match(/(?:^|;\s*)yes_edu_editor=([a-f0-9]{64})(?:;|$)/)?.[1];
  const session = sessions.get(token);
  if (session?.id === id && session.expires > Date.now()) return session;
  if (session?.expires < Date.now()) sessions.delete(token);
  return null;
}

const field = (fields, name, length) => (fields.get(name) || '').trim().slice(0, length);
const bilingual = (fields, name, length) => ({
  bn: field(fields, name + '.bn', length),
  en: field(fields, name + '.en', length),
});
const normalizePhone = (phone) => phone.replace(/[০-৯]/g, digit => String('০১২৩৪৫৬৭৮৯'.indexOf(digit))).replace(/[ ()-]/g, '');

function link(fields, name) {
  const value = field(fields, name, 250);
  if (!value) return '';
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Expected an HTTPS link');
  return url.href;
}

function image(fields, name) {
  const value = fields.get(name) || '';
  if (!value || value === '/assets/demo-campus.jpg') return value;
  const match = value.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match || match[2].length > 1_400_000) throw new Error('Invalid image');
  const bytes = Buffer.from(match[2], 'base64');
  const valid = {
    jpeg: bytes.subarray(0,3).equals(Buffer.from([255,216,255])),
    png: bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),
    webp: bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP',
  };
  if (!valid[match[1]]) throw new Error('Invalid image contents');
  return value;
}

function updatedSite(fields, site) {
  const theme = fields.get('theme');
  if (!Object.hasOwn(themes, theme)) throw new Error('Invalid theme');
  const next = { ...site, theme, pages: {} };
  for (const field of Object.keys(copyFields)) next[field] = bilingual(fields, field, field === 'intro' ? 2500 : 250);
  if (!next.name.bn || !next.headline.bn) throw new Error('Bangla name and headline are required');
  next.phone = normalizePhone(field(fields, 'phone', 25));
  if (next.phone && !/^\+?\d{7,16}$/.test(next.phone)) throw new Error('Invalid phone number');
  next.resultsUrl = link(fields, 'resultsUrl');
  next.portalUrl = link(fields, 'portalUrl');
  next.logo = image(fields, 'logo');
  next.photo = image(fields, 'photo');

  for (const section of Object.keys(sections).filter(key => key !== 'home')) {
    const keyPattern = new RegExp('^' + section + '\\.(\\d+)\\.title\\.(bn|en)$');
    const indices = [...new Set([...fields.keys()].map(key => key.match(keyPattern)?.[1]).filter(Boolean))];
    if (indices.length > 30) throw new Error('Too many entries');
    const items = indices.map(index => {
      const key = section + '.' + index;
      const title = bilingual(fields, key + '.title', 250);
      const body = bilingual(fields, key + '.body', 2500);
      return {
        title, body,
        image: section === 'gallery' ? image(fields, key + '.image') : '',
        video: section === 'gallery' ? link(fields, key + '.video') : '',
      };
    }).filter(row => row.title.bn || row.title.en);
    next.pages[section] = { visible: fields.has(section + '.visible'), items };
  }
  return next;
}

function institutionIds() {
  mkdirSync(dataPath, { recursive: true, mode: 0o700 });
  const registered = readdirSync(dataPath)
    .map(filename => filename.match(/^([a-z0-9-]+)\.registration\.json$/)?.[1])
    .filter(Boolean);
  return [...new Set([...Object.keys(demoSites), ...registered])];
}

const school = schoolApp({
  store, ids: institutionIds, readSite, form, key, limited, send, redirect,
  accounts: JSON.parse(process.env.YES_EDU_APP_ACCOUNTS || '{}'),
  smsConfig: JSON.parse(process.env.YES_EDU_SMS_GATEWAYS || '{}'),
  demo: process.env.YES_EDU_APP_DEMO === '1',
});

const server = createServer(async (req,res) => {
  try {
    const url = new URL(req.url, 'http://' + host + ':' + port);
    const path = url.pathname;
    const read = req.method === 'GET';

    if (read && path === '/') {
      const sites = Object.fromEntries(institutionIds().map(id => [id, readSite(id)]));
      return send(res, 200, directory(sites));
    }
    if (read && path.startsWith('/assets/')) {
      const name = path.slice(8);
      if (Object.hasOwn(assets,name)) return send(res, 200, readFileSync(resolve('public',name)), assets[name], { 'Cache-Control': 'public, max-age=3600' });
    }

    const schoolRoute = path.match(/^\/schools\/([a-z0-9-]+)\/app(?:\/([a-z-]+))?\/?$/);
    if (schoolRoute) return await school.route(req,res,url,schoolRoute);

    const route = path.match(/^\/schools\/([a-z0-9-]+)(?:\/([a-z-]+))?\/?$/);
    if (!route) return send(res, 404, 'Page not found', 'text/plain; charset=utf-8');
    const id = route[1];
    const page = route[2] || 'home';
    const base = '/schools/' + id;
    const site = readSite(id);
    if (!site) return send(res,404,'Page not found', 'text/plain; charset=utf-8');

    if (page === 'login' || page === 'manage' || page === 'logout') {
      const password = Object.hasOwn(passwordMap, id) && typeof passwordMap[id] === 'string' ? passwordMap[id] : '';
      if (!password) return send(res, 503, signIn(site,id,'এই প্রতিষ্ঠানের সম্পাদক লগইন এখনো চালু হয়নি।'));
      if (page === 'login') {
        if (read) return send(res,200,signIn(site,id));
        if (req.method !== 'POST') return send(res,405,'Method not allowed');
        if (limited(loginAttempts, id + ':' + req.socket.remoteAddress, 12)) return send(res,429,signIn(site,id,'কিছুক্ষণ পরে আবার চেষ্টা করুন।'));
        const fields = await form(req,4096);
        if (!timingSafeEqual(key(fields.get('password') || ''),key(password))) return send(res,401,signIn(site,id,'পাসওয়ার্ড মেলেনি।'));
        for (const [token, session] of sessions) {
          if (session.expires < Date.now()) sessions.delete(token);
        }
        const token = randomBytes(32).toString('hex');
        sessions.set(token, { id, csrf: randomBytes(32).toString('hex'), expires: Date.now() + sessionMs });
        return redirect(res,base + '/manage',{
          'Set-Cookie': 'yes_edu_editor=' + token + '; Path=' + base + '; HttpOnly; SameSite=Strict; Max-Age=' + sessionMs / 1000,
        });
      }
      const session = sessionFor(req,id);
      if (!session) return redirect(res,base + '/login');
      if (page === 'logout') {
        if (req.method !== 'POST') return send(res,405,'Method not allowed');
        const fields = await form(req,4096);
        if (fields.get('token') !== session.csrf) return send(res,403,'Permission denied');
        for (const [token, active] of sessions) if (active === session) sessions.delete(token);
        return redirect(res,base + '/login',{
          'Set-Cookie': 'yes_edu_editor=; Path=' + base + '; HttpOnly; SameSite=Strict; Max-Age=0',
        });
      }
      if (read) return send(res,200,editorPage(site,id,session.csrf,url.searchParams.get('status'),store(id,'inquiries') || []));
      if (req.method !== 'POST') return send(res,405,'Method not allowed');
      try {
        const fields = await form(req,12_000_000);
        if (fields.get('token') !== session.csrf) return send(res,403,'Permission denied');
        store(id,'site',updatedSite(fields,readSite(id)));
      } catch {
        return redirect(res,base + '/manage?status=error');
      }
      return redirect(res,base + '/manage?status=saved');
    }

    if (page !== 'home' && (!Object.hasOwn(sections,page) || !site.pages[page]?.visible)) return send(res, 404, 'Page not found', 'text/plain; charset=utf-8');
    const preference = url.searchParams.get('lang');
    const remembered = req.headers.cookie?.match(/(?:^|;\s*)yes_edu_language=(bn|en)(?:;|$)/)?.[1];
    const lang = preference === 'en' || preference === 'bn' ? preference : remembered || 'bn';
    const languageCookie = { 'Set-Cookie': 'yes_edu_language=' + lang + '; Path=' + base + '; SameSite=Lax; Max-Age=31536000' };
    const preview = Object.hasOwn(themes,url.searchParams.get('theme')) ? url.searchParams.get('theme') : '';
    if (read) return send(res,200,publicPage(site,id,page,lang,preview,url.searchParams), undefined, languageCookie);

    if (req.method === 'POST' && page === 'contact') {
      const next = new URLSearchParams({ lang });
      if (preview) next.set('theme',preview);
      const fields = await form(req,20_000);
      const entry = {
        name: field(fields,'name',100),
        phone: normalizePhone(field(fields,'phone',25)),
        program: field(fields,'program',250),
        message: field(fields,'message',1500),
        at: new Date().toISOString(),
      };
      if (fields.get('company') || !entry.name || !/^\+?\d{7,16}$/.test(entry.phone) || !entry.message || limited(inquiryAttempts,id + ':' + req.socket.remoteAddress,10)) {
        next.set('error','1');
      } else {
        const messages = store(id,'inquiries') || [];
        store(id,'inquiries',[entry,...messages]);
        next.set('sent','1');
      }
      return redirect(res,base + '/contact?' + next + '#inquiry');
    }
    return send(res,405,'Method not allowed');
  } catch (error) {
    console.error(error.message);
    if (!res.headersSent) send(res,400,'Request could not be completed.', 'text/plain; charset=utf-8');
  }
});

const smsTimer = setInterval(() => {
  school.processMessages().catch(() => console.error('The SMS queue could not be processed.'));
}, 1000);
smsTimer.unref();

server.listen(port, host, () => console.log('YES EDU Lite at http://' + host + ':' + server.address().port));
