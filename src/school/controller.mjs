import { randomBytes, timingSafeEqual } from 'node:crypto';
import { assignFee, demoRecords, dhakaDay, input, saveAttendance, saveClassSchedule, saveSettings, saveStudent, schoolRecords, validDay } from './records.mjs';
import { attendanceCsv, attendanceGroups, attendanceReport, reportOptions } from './attendance-report.mjs';
import { gatewayFor, smsWorker } from './sms.mjs';
import { schoolSignIn, schoolView } from './views.mjs';

const lifetime = 8 * 60 * 60;
const appPages = ['home', 'attendance', 'attendance-report', 'students', 'fees', 'sms'];
const errors = new Set(['badAttendance', 'lateTime', 'markFirst', 'badStudent', 'duplicateRoll', 'badFee', 'badSettings', 'badSchedule', 'attendanceChanged']);
const demoAccounts = {
  'as-sunna': [
    { username: 'admin', password: 'demo-admin-local', role: 'admin' },
    { username: 'teacher', password: 'demo-teacher-local', role: 'teacher', group: 'তৃতীয় — ক' },
  ],
  'progoti-school': [{ username: 'admin', password: 'demo-progoti-local', role: 'admin' }],
};

export function schoolApp({ store, ids, readSite, form, key, limited, send, redirect,
  accounts, smsConfig, demo, request }) {
  if (demo && Object.values(smsConfig).some(profile => profile?.mode === 'mimsms')) {
    throw new Error('Use the simulated SMS gateway with demo accounts.');
  }
  const sessions = new Map();
  const attempts = new Map();
  const processMessages = smsWorker({ store, ids, config: smsConfig, request });

  async function route(req, res, url, match) {
    const [, id, subpage = 'home'] = match;
    const base = '/schools/' + id + '/app';
    const site = readSite(id);
    if (!site) return send(res, 404, 'School not found');
    const query = url.searchParams;
    const explicit = query.get('lang');
    const cookie = req.headers.cookie || '';
    const memory = cookie.match(/(?:^|;\s*)yes_edu_app_language=(bn|en)(?:;|$)/)?.[1];
    const lang = explicit === 'en' || explicit === 'bn' ? explicit : memory || 'bn';
    const languageCookie = 'yes_edu_app_language=' + lang + '; Path=' + base + '; SameSite=Lax; HttpOnly; Max-Age=31536000';
    const read = req.method === 'GET';
    const token = cookie.match(/(?:^|;\s*)yes_edu_app_session=([a-f0-9]{64})(?:;|$)/)?.[1];
    const session = sessions.get(token);
    const valid = session?.id === id && session.expires > Date.now();
    const content = (status, body) => send(res, status, body, undefined, { 'Set-Cookie': languageCookie });
    const signin = (status, warning) => content(status, schoolSignIn({ site, base, lang, warning }));
    const getState = () => store(id, 'school') || (demo && id === 'as-sunna' ? demoRecords() : schoolRecords());

    if (subpage === 'login') {
      if (read) return signin(200);
      if (req.method !== 'POST') return send(res,405,'Method not allowed');
      if (limited(attempts, id + ':' + req.socket.remoteAddress, 12)) return signin(429,{ bn: 'একটু পরে আবার চেষ্টা করুন।', en: 'Please try again in a few minutes.' });
      const fields = await form(req,8192);
      const username = input(fields,'username').toLowerCase();
      const options = Object.hasOwn(accounts, id) ? accounts[id] : demo && Object.hasOwn(demoAccounts,id) ? demoAccounts[id] : [];
      const user = Array.isArray(options) && options.find(row => typeof row.username === 'string' && row.username.toLowerCase() === username);
      const password = fields.get('password') || '';
      if (!user || typeof user.password !== 'string' || !user.password || !timingSafeEqual(key(password),key(user.password)) ||
          !['admin','teacher'].includes(user.role) || (user.role === 'teacher' && !user.group)) {
        return signin(401,{ bn: 'ব্যবহারকারীর নাম বা পাসওয়ার্ড মেলেনি।', en: 'Check your username and password.' });
      }
      const next = randomBytes(32).toString('hex');
      for (const [old, active] of sessions) if (active.expires < Date.now()) sessions.delete(old);
      if (valid) sessions.delete(token);
      sessions.set(next, { id, username, role: user.role, group: user.role === 'teacher' ? user.group : '', csrf: randomBytes(32).toString('hex'), expires: Date.now() + lifetime * 1000 });
      return redirect(res,base,{ 'Set-Cookie': [
        languageCookie, 'yes_edu_app_session=' + next + '; Path=' + base + '; HttpOnly; SameSite=Strict; Max-Age=' + lifetime,
      ] });
    }

    if (!valid) return redirect(res,base + '/login?lang=' + lang);
    if (subpage === 'logout') {
      if (req.method !== 'POST') return send(res,405,'Method not allowed');
      const fields = await form(req,4096);
      if (input(fields,'token') !== session.csrf) return send(res,403,'Permission denied');
      sessions.delete(token);
      return redirect(res,base + '/login',{ 'Set-Cookie': 'yes_edu_app_session=; Path=' + base + '; HttpOnly; SameSite=Strict; Max-Age=0' });
    }

    if (!appPages.includes(subpage)) return send(res,404,'Page not found');
    if (session.role === 'teacher' && !['home','attendance','attendance-report'].includes(subpage)) return send(res,403,'Permission denied');
    const now = new Date();
    if (read) {
      const state = getState();
      if (subpage === 'attendance-report') {
        const options = reportOptions(state,query,session.group,now);
        const report = attendanceReport(state,options);
        if (query.get('format') === 'csv') {
          if (!options.valid) return send(res,400,'Choose a valid attendance date range and class');
          return send(res,200,attendanceCsv(report.rows,lang),'text/csv; charset=utf-8',{
            'Content-Disposition': 'attachment; filename="attendance-' + options.from + '-to-' + options.to + '.csv"',
          });
        }
        return content(200,schoolView({ site, base, page: subpage, lang, session, query, state, now, report, options }));
      }
      const today = dhakaDay(now);
      const selected = query.get('day');
      const day = validDay(selected || '') && selected <= today ? selected : today;
      const groups = attendanceGroups(state,session.group);
      const group = session.group || (groups.includes(query.get('group')) ? query.get('group') : groups[0] || '');
      return content(200, schoolView({ site, base, page: subpage, lang, session, query, state, now, day, group, groups, gateway: gatewayFor(smsConfig,id) }));
    }

    if (req.method !== 'POST' || ['home','attendance-report'].includes(subpage)) return send(res,405,'Method not allowed');
    const fields = await form(req,250_000);
    if (input(fields,'token') !== session.csrf) return send(res,403,'Permission denied');
    const schedule = subpage === 'attendance' && input(fields,'intent') === 'schedule';
    if (schedule && session.role !== 'admin') return send(res,403,'Permission denied');
    const state = getState();
    const next = new URLSearchParams({ notice: 'saved' });
    if (subpage === 'attendance') {
      next.set('day',input(fields,'day'));
      next.set('group',input(fields,'group'));
    }
    try {
      if (subpage === 'attendance') {
        if (schedule) saveClassSchedule(state,fields);
        else saveAttendance(state,fields,session,now);
      }
      if (subpage === 'students') saveStudent(state,fields);
      if (subpage === 'sms') saveSettings(state,fields);
      if (subpage === 'fees') next.set('notice',assignFee(state,fields,now) ? 'feeSaved' : 'feeDuplicate');
      store(id,'school',state);
    } catch (error) {
      if (!errors.has(error.message)) throw error;
      next.set('notice',error.message);
    }
    return redirect(res,base + '/' + subpage + '?' + next);
  }
  return { route, processMessages };
}
