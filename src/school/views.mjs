import { esc } from '../views.mjs';
import { attendanceRevision, attendanceRoster, attendanceStates, classSchedule, dhakaDay } from './records.mjs';
import { usedToday } from './sms.mjs';

const copy = (bn, en) => ({ bn, en });
const pages = {
  home: copy('ড্যাশবোর্ড', 'Dashboard'),
  attendance: copy('উপস্থিতি', 'Attendance'),
  'attendance-report': copy('উপস্থিতির প্রতিবেদন', 'Attendance report'),
  students: copy('শিক্ষার্থী', 'Students'),
  fees: copy('ফি নির্ধারণ', 'Assign fees'),
  sms: copy('এসএমএস', 'SMS'),
};
const statuses = {
  present: copy('উপস্থিত', 'Present'),
  late: copy('দেরি', 'Late'),
  absent: copy('অনুপস্থিত', 'Absent'),
  excused: copy('ছুটি', 'Excused'),
  unmarked: copy('অচিহ্নিত', 'Unmarked'),
  fee: copy('ফি নির্ধারণ', 'Fee assignment'),
  queued: copy('অপেক্ষায়', 'Queued'),
  accepted: copy('গেটওয়ে গ্রহণ করেছে', 'Gateway accepted'),
  failed: copy('পাঠানো ব্যর্থ', 'Rejected'),
  unknown: copy('অবস্থা অনিশ্চিত', 'Needs review'),
  simulated: copy('পরীক্ষামূলক', 'Simulated'),
  skipped: copy('বাদ পড়েছে', 'Skipped'),
  noPhone: copy('মোবাইল নম্বর নেই', 'No mobile number'),
  optedOut: copy('এসএমএস বন্ধ', 'SMS opt-out'),
  sending: copy('পাঠানো হচ্ছে', 'Submitting'),
  cancelled: copy('বাতিল', 'Cancelled'),
  expired: copy('দিন শেষ', 'Attendance alert expired'),
};
const notices = {
  saved: copy('পরিবর্তন সংরক্ষণ হয়েছে।', 'Your changes were saved.'),
  feeSaved: copy('নতুন ফি সংরক্ষণ হয়েছে। আগের একই ফি পুনরায় যোগ হয়নি।', 'New fees were saved. Existing assignments were kept.'),
  feeDuplicate: copy('এই মাসে একই ফি আগে থেকেই নির্ধারণ করা আছে।', 'This fee is already assigned for the selected month.'),
  badStudent: copy('নাম, শ্রেণি ও মোবাইল নম্বর ঠিক আছে কি দেখুন।', 'Check the name, class and mobile number.'),
  duplicateRoll: copy('এই শ্রেণিতে একই রোল আছে।', 'This roll already exists in the class.'),
  attendanceChanged: copy('তালিকাটি ইতিমধ্যে বদলেছে। সর্বশেষ তালিকা দেখে আবার চেষ্টা করুন।', 'This sheet changed after you opened it. Review the updated list and try again.'),
  badSchedule: copy('শ্রেণি শুরুর সময় ও দেরির ছাড় আবার দেখুন।', 'Check the class start time and grace period.'),
  badAttendance: copy('শ্রেণি, তারিখ ও উপস্থিতির সময় আবার দেখুন।', 'Check the class, date and attendance time.'),
  lateTime: copy('দেরি হলে প্রবেশের সময় লিখুন।', 'Enter the arrival time for a late student.'),
  markFirst: copy('আগে অন্তত একজন শিক্ষার্থীর উপস্থিতি চিহ্নিত করুন।', 'Mark attendance for at least one student first.'),
  badFee: copy('শিক্ষার্থী বা শ্রেণি, ফি, মাস ও শেষ তারিখ ঠিক আছে কি দেখুন।', 'Check the student or class, fee amount, month and due date.'),
  badSettings: copy('সময় এবং এসএমএস সীমা আবার দেখুন।', 'Check the time and SMS settings.'),
};
const t = (lang, bn, en) => lang === 'en' ? en : bn;
const loc = (lang, item) => esc(item[lang] || item.bn || item.en);
const yes = checked => checked ? ' checked' : '';
const n = (lang, value) => new Intl.NumberFormat(lang === 'en' ? 'en-BD' : 'bn-BD').format(value);

const iconPaths = {
  home: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  attendance: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 10h16m-12 5 2 2 4-4"/>',
  students: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/><circle cx="9" cy="7" r="4"/>',
  fees: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18m-14 5h4"/>',
  sms: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5h-3L3 22l1.5-5.2A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 11h8m-8 4h5"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
};
const icon = name => '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (iconPaths[name] || '') + '</svg>';
const label = (lang, key) => loc(lang, statuses[key]);
const badge = (lang, key) => `<span class="pill pill-${key}">${label(lang, key)}</span>`;
const csrf = token => `<input type="hidden" name="token" value="${esc(token)}">`;

function document(lang, title, markup) {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(title)}</title><link rel="stylesheet" href="/assets/school.css"><script src="/assets/school.js" defer></script></head><body>${markup}</body></html>`;
}

export function schoolSignIn({ site, base, lang, warning }) {
  const title = t(lang, 'স্কুল অ্যাপে প্রবেশ', 'Sign in to the school app');
  return document(lang,title,`<main class="app-login"><a class="language" href="?lang=${lang === 'en' ? 'bn' : 'en'}">${t(lang,'English','বাংলা')}</a>
  <div class="login-box"><div class="brand-mark">Y</div><p class="login-brand">YES EDU Lite</p><h1>${title}</h1><p class="muted">${loc(lang,site.name)}</p>
  ${warning ? `<p class="feedback error" role="alert">${loc(lang,warning)}</p>` : ''}
  <form action="${base}/login?lang=${lang}" method="post" class="stack">
  <label>${t(lang,'ব্যবহারকারীর নাম','Username')}<input name="username" maxlength="80" required autocomplete="username"></label>
  <label>${t(lang,'পাসওয়ার্ড','Password')}<input name="password" type="password" maxlength="256" required autocomplete="current-password"></label>
  <button class="primary" type="submit">${t(lang,'প্রবেশ করুন','Sign in')}</button></form>
  <a class="back" href="${base.slice(0,-4)}">${t(lang,'প্রতিষ্ঠানের ওয়েবসাইট','School website')} →</a></div></main>`);
}

export function schoolView(context) {
  const { site, base, lang, page, session, query } = context;
  const settings = { home: dashboard, attendance, 'attendance-report': attendanceHistory, students, fees, sms };
  const teacher = session.role === 'teacher';
  const nav = (teacher ? ['home','attendance'] : ['home','attendance','students','fees','sms']).map(key => {
    const path = key === 'home' ? base : base + '/' + key;
    const active = page === key || (page === 'attendance-report' && key === 'attendance');
    return `<a class="nav-item${active ? ' active' : ''}"${active ? ' aria-current="page"' : ''} href="${path}">${icon(key)}<span>${loc(lang,pages[key])}</span></a>`;
  }).join('');
  const notice = query.get('notice');
  const title = pages[page][lang];
  return document(lang,title,`<div class="app-shell"><aside class="sidebar"><a href="${base}" class="brand"><span class="brand-mark">Y</span><span>YES EDU<span class="brand-lite"> Lite</span><small>${loc(lang,site.name)}</small></span></a>
  <nav aria-label="${t(lang,'প্রধান মেনু','Main menu')}">${nav}</nav>
  <a class="sidebar-link" href="${base.slice(0,-4)}">${t(lang,'প্রতিষ্ঠানের ওয়েবসাইট','School website')} ↗</a></aside>
  <div class="workspace"><header class="topbar"><span class="school-name">${loc(lang,site.name)}</span><div class="top-actions">
  <a class="language" href="?${esc(new URLSearchParams([...query.entries()].filter(([key]) => !['lang','notice'].includes(key)).concat([['lang',lang === 'en' ? 'bn' : 'en']])).toString())}">${t(lang,'English','বাংলা')}</a>
  <span class="role">${teacher ? t(lang,'শিক্ষক','Teacher') : t(lang,'প্রশাসক','Admin')}</span>
  <form action="${base}/logout" method="post">${csrf(session.csrf)}<button class="signout">${t(lang,'লগ আউট','Sign out')}</button></form></div></header>
  <main class="app-main">${Object.hasOwn(notices,notice) ? `<p class="feedback${notice.startsWith('bad') || ['lateTime','markFirst','duplicateRoll','attendanceChanged'].includes(notice) ? ' error' : ''}" role="status">${loc(lang,notices[notice])}</p>` : ''}
  ${settings[page](context)}</main></div></div>`);
}

function intro(title, description, extra = '') {
  return `<div class="page-intro"><div><h1>${title}</h1><p class="muted">${description}</p></div>${extra}</div>`;
}

function dashboard({ state, base, session, lang, now, site }) {
  const students = state.students.filter(student => !session.group || student.group === session.group);
  const today = dhakaDay(now);
  const marked = students.map(student => state.attendance[today]?.[student.id]?.status);
  const teacher = session.role === 'teacher';
  const counts = [
    ['students',t(lang,'শিক্ষার্থী','Students'),students.length],
    ['present',t(lang,'উপস্থিত','Present'),marked.filter(status => status === 'present').length],
    ['late',t(lang,'দেরি','Late'),marked.filter(status => status === 'late').length],
    ['absent',t(lang,'অনুপস্থিত','Absent'),marked.filter(status => status === 'absent').length],
  ];
  const tasks = [['attendance', t(lang,'ক্লাসের হাজিরা নিন','Mark your class attendance')]];
  if (!teacher) {
    tasks.push(['fees', t(lang,'একজন বা পুরো ক্লাসের ফি যোগ করুন','Assign fees to a student or class')],
      ['sms', t(lang,'সীমা, বার্তা ও ব্যবহারের হিসাব দেখুন','Manage alerts, limits and message history')]);
  }
  return `<section class="welcome"><div><p>${loc(lang,site.name)}</p><h1>${t(lang,'আজকের কাজ','Today’s work')}</h1><p>${new Intl.DateTimeFormat(lang === 'en' ? 'en-BD' : 'bn-BD',{dateStyle:'full',timeZone:'Asia/Dhaka'}).format(now)}</p>
  <a class="primary" href="${base}/attendance">${icon('attendance')} ${t(lang,'হাজিরা নিন','Mark attendance')}</a></div>
  <div class="welcome-art" aria-hidden="true"><div class="art-sheet"><i></i><i></i><i></i><i></i></div><span>✓</span></div></section>
  <section class="stats">${counts.map(([kind, name, value]) => `<div class="stat"><span class="stat-dot dot-${kind}"></span><span>${name}</span><strong>${n(lang,value)}</strong></div>`).join('')}</section>
  <section class="task-section"><h2>${t(lang,'কাজ শুরু করুন','Start a task')}</h2><div class="tasks">
  ${tasks.map(([key, description]) => `<a class="task" href="${base}/${key}"><span class="tile-icon">${icon(key)}</span><div><strong>${loc(lang,pages[key])}</strong><p>${description}</p></div>${icon('arrow')}</a>`).join('')}</div></section>`;
}

function attendance({ state, base, session, lang, now, day, group, groups }) {
  const students = attendanceRoster(state,day,group);
  const current = state.attendance[day] || {};
  const { start: early, grace } = classSchedule(state,group);
  const reportLink = base + '/attendance-report?' + new URLSearchParams({ group });
  const prettyDay = new Intl.DateTimeFormat(lang === 'en' ? 'en-BD' : 'bn-BD',{dateStyle:'full',timeZone:'Asia/Dhaka'}).format(new Date(day + 'T00:00:00+06:00'));
  return intro(t(lang,'উপস্থিতি','Attendance'),t(lang,'শ্রেণি বাছাই করে উপস্থিতি চিহ্নিত করুন।','Choose a class and mark attendance.'),
    `<a class="secondary" href="${esc(reportLink)}">${loc(lang,pages['attendance-report'])}</a>`) +
    `<form class="panel filter-bar" method="get" action="${base}/attendance"><label>${t(lang,'শ্রেণি','Class')}<select name="group">
      ${groups.map(name => `<option${name === group ? ' selected' : ''}>${esc(name)}</option>`).join('')}</select></label>
      <label>${t(lang,'তারিখ','Date')}<input type="date" name="day" required max="${dhakaDay(now)}" value="${day}"></label>
      <button class="secondary">${t(lang,'তালিকা দেখুন','Show class')}</button></form>
    ${session.role === 'admin' && state.students.some(student => student.group === group) ? scheduleForm({base,session,lang,day,group,early,grace}) : ''}
    ${!students.length ? `<div class="panel empty">${t(lang,'এই শ্রেণিতে কোনো শিক্ষার্থী নেই।','There are no students in this class.')}</div>` :
    `<form class="panel roster" method="post" action="${base}/attendance">${csrf(session.csrf)}
      <input type="hidden" name="day" value="${day}"><input type="hidden" name="group" value="${esc(group)}">
      <input type="hidden" name="revision" value="${esc(attendanceRevision(state,day,group))}">
      <div class="section-head"><div><h2>${esc(group)}</h2><p class="muted">${prettyDay} · ${t(lang,'শুরু','Starts')} ${early} · ${n(lang,grace)} ${t(lang,'মিনিট ছাড়','min grace')}</p></div>
      <button type="button" class="secondary" data-mark-unmarked>${t(lang,'অচিহ্নিত সবাই উপস্থিত','Mark unmarked present')}</button></div>
      <div class="live-summary" aria-live="polite">${['present','late','absent','excused','unmarked'].map(status =>
        `<span>${label(lang,status)} <strong data-count="${status}">${n(lang,students.filter(student => (current[student.id]?.status || 'unmarked') === status).length)}</strong></span>`).join('')}</div>
      ${students.map(student => {
        const row = current[student.id] || {};
        return `<fieldset class="student-row" data-attendance-row><legend class="sr-only">${esc(student.name)}</legend>
        <div class="student-name"><span class="avatar">${esc(Array.from(student.name)[0])}</span><div><strong>${esc(student.name)}</strong>
        <small>${student.roll ? t(lang,'রোল ','Roll ') + esc(student.roll) : ''}</small></div></div>
        <div class="attendance-options">${attendanceStates.map(status => `<label class="choice choice-${status}"><input type="radio" name="status.${student.id}" value="${status}"${yes(row.status === status)}><span>${label(lang,status)}</span></label>`).join('')}</div>
        <label class="time-label">${t(lang,'প্রবেশের সময়','Arrival')}<input type="time" name="arrival.${student.id}" value="${esc(row.arrival)}" data-arrival data-start="${early}" data-grace="${grace}"></label></fieldset>`;
      }).join('')}
      <div class="form-footer">${day === dhakaDay(now) && state.settings.enabled ? `<label class="switch"><input type="checkbox" name="notify" checked><span>${t(lang,'চালু থাকা এসএমএস পাঠান','Send enabled SMS alerts')}</span></label>` : '<span></span>'}
      <button class="primary">${t(lang,'উপস্থিতি সংরক্ষণ','Save attendance')}</button></div></form>`}`;
}

function students({ state, base, session, lang, query }) {
  const record = state.students.find(student => student.id === query.get('edit'));
  const rows = state.students;
  const field = (name, caption, value, options = '') => `<label>${caption}<input name="${name}" value="${esc(value)}" ${options}></label>`;
  return intro(t(lang,'শিক্ষার্থী','Students'),t(lang,'শ্রেণি, রোল ও অভিভাবকের মোবাইল নম্বর পরিচালনা করুন।','Manage class, roll and guardian mobile numbers.')) +
  `<div class="two-panels"><form class="panel stack" method="post" action="${base}/students">${csrf(session.csrf)}
  <input type="hidden" name="id" value="${esc(record?.id)}"><h2>${record ? t(lang,'শিক্ষার্থী সম্পাদনা','Edit student') : t(lang,'শিক্ষার্থী যোগ করুন','Add student')}</h2>
  ${field('name',t(lang,'শিক্ষার্থীর নাম','Student name'),record?.name,'required maxlength="100"')}
  ${field('group',t(lang,'শ্রেণি ও শাখা','Class and section'),record?.group,'required maxlength="45" list="groups"')}
  <datalist id="groups">${[...new Set(rows.map(student => student.group))].map(group => `<option>${esc(group)}</option>`).join('')}</datalist>
  ${field('roll',t(lang,'রোল','Roll'),record?.roll,'maxlength="16"')}
  ${field('phone',t(lang,'অভিভাবকের মোবাইল','Guardian mobile'),record?.phone?.replace(/^88/,''),'type="tel" maxlength="28" placeholder="01XXXXXXXXX"')}
  <label class="switch"><input type="checkbox" name="sms"${yes(record?.sms ?? true)}><span>${t(lang,'অভিভাবককে এসএমএস পাঠানো যাবে','Allow guardian SMS')}</span></label>
  <button class="primary">${t(lang,'সংরক্ষণ করুন','Save student')}</button></form>
  <section class="panel"><div class="section-head"><h2>${t(lang,'শিক্ষার্থী তালিকা','Student list')}</h2><span class="pill">${n(lang,rows.length)}</span></div>
  ${rows.length ? `<label class="search">${t(lang,'নাম বা শ্রেণি দিয়ে খুঁজুন','Search by name or class')}<input type="search" data-filter="[data-student-list]"></label>
  <ul class="list" data-student-list>${rows.map(student => `<li><div><strong>${esc(student.name)}</strong><small>${esc(student.group)} ${student.roll ? ' · ' + esc(student.roll) : ''}</small></div>
  <a href="?edit=${student.id}">${t(lang,'সম্পাদনা','Edit')} →</a></li>`).join('')}</ul>` : `<p class="muted">${t(lang,'শিক্ষার্থী যোগ করলে এখানে দেখাবে।','Students will appear here after you add them.')}</p>`}</section></div>`;
}

function fees({ state, base, session, lang, now }) {
  const groups = [...new Set(state.students.map(student => student.group))];
  return intro(t(lang,'ফি নির্ধারণ','Assign fees'),t(lang,'একজন শিক্ষার্থী অথবা পুরো শ্রেণির জন্য ফি যোগ করুন।','Assign fees to one student or a whole class.')) +
  `<div class="two-panels"><form class="panel stack" method="post" action="${base}/fees">${csrf(session.csrf)}<h2>${t(lang,'নতুন ফি','New fee')}</h2>
  <label>${t(lang,'ফির নাম','Fee name')}<input name="title" required maxlength="80" placeholder="${t(lang,'মাসিক বেতন','Tuition fee')}"></label>
  <div class="field-grid"><label>${t(lang,'টাকা','Amount in taka')}<input name="amount" inputmode="decimal" required placeholder="${t(lang,'৫০০','500')}"></label>
  <label>${t(lang,'কোন মাসের ফি','Fee month')}<input name="month" type="month" value="${dhakaDay(now).slice(0,7)}" required></label></div>
  <label>${t(lang,'জমা দেওয়ার শেষ তারিখ','Payment due date')}<input name="due" type="date" required></label>
  <label>${t(lang,'শ্রেণি','Class')}<select name="group" data-fee-group><option value="">${t(lang,'শ্রেণি নির্বাচন','Choose a class')}</option>
  ${groups.map(group => `<option>${esc(group)}</option>`).join('')}</select></label>
  <label>${t(lang,'অথবা একজন শিক্ষার্থী','Or choose one student')}<select name="student" data-fee-student><option value="">${t(lang,'শিক্ষার্থী নির্বাচন','Choose a student')}</option>
  ${state.students.map(student => `<option value="${student.id}">${esc(student.name)} · ${esc(student.group)}</option>`).join('')}</select></label>
  ${state.settings.enabled && state.settings.fee ? `<label class="switch"><input type="checkbox" name="notify" checked><span>${t(lang,'অভিভাবককে ফি এসএমএস পাঠান','Notify the guardian by SMS')}</span></label>` : ''}
  <button class="primary">${t(lang,'ফি নির্ধারণ করুন','Assign fee')}</button></form>
  <section class="panel"><h2>${t(lang,'সাম্প্রতিক ফি','Recent fees')}</h2>
  ${state.fees.length ? `<ul class="list">${state.fees.slice(-30).reverse().map(fee => `<li><div><strong>${esc(fee.title)}</strong><small>${esc(state.students.find(student => student.id === fee.studentId)?.name)} · ${esc(fee.month)}</small></div>
  <strong class="money">৳ ${n(lang,fee.paisa / 100)}</strong></li>`).join('')}</ul>` : `<p class="muted">${t(lang,'এখনও কোনো ফি নির্ধারণ হয়নি।','No fees have been assigned.')}</p>`}</section></div>`;
}

function sms({ state, base, session, lang, now, gateway }) {
  const used = usedToday(state, dhakaDay(now));
  const settings = state.settings;
  const queued = state.messages.filter(message => message.status === 'queued').length;
  const summary = gateway.mode === 'simulate'
    ? t(lang,'পরীক্ষামূলক মোড। ফোনে কোনো বার্তা যাবে না।','Simulation mode. No SMS is sent to a phone.')
    : gateway.mode === 'mimsms' ? t(lang,'MiMSMS গেটওয়ে সংযুক্ত।','MiMSMS gateway configured.')
    : t(lang,'এসএমএস গেটওয়ে সংযুক্ত হয়নি।','An SMS gateway has not been configured.');
  const toggle = (key, title) => `<label class="switch"><input type="checkbox" name="${key}"${yes(settings[key])}><span>${title}</span></label>`;
  return intro(t(lang,'অভিভাবকের এসএমএস','Guardian SMS'),summary,`<span class="pill">${settings.enabled ? t(lang,'এসএমএস চালু','SMS enabled') : t(lang,'এসএমএস বন্ধ','SMS disabled')}</span>`) +
  `<section class="stats sms-stats"><div class="stat"><span>${t(lang,'আজ চেষ্টা করা হয়েছে','Attempts today')}</span><strong>${n(lang,used)} / ${n(lang,settings.limit)}</strong></div>
  <div class="stat"><span>${t(lang,'অপেক্ষায়','Queued')}</span><strong>${n(lang,queued)}</strong></div>
  <div class="stat"><span>${t(lang,'আজ বাকি','Remaining today')}</span><strong>${n(lang,Math.max(0,settings.limit - used))}</strong></div></section>
  <div class="two-panels"><form class="panel stack" method="post" action="${base}/sms">${csrf(session.csrf)}<h2>${t(lang,'নিয়ন্ত্রণ','Controls')}</h2>
  ${toggle('enabled',t(lang,'এসএমএস চালু করুন','Enable SMS'))}
  <fieldset class="control-group"><legend>${t(lang,'কোন বার্তা যাবে','Alerts to send')}</legend>
  ${toggle('absent',t(lang,'অনুপস্থিতি','Absence'))}${toggle('late',t(lang,'দেরিতে উপস্থিতি','Late arrival'))}${toggle('fee',t(lang,'ফি নির্ধারণ','Fee assignment'))}</fieldset>
  <label>${t(lang,'দৈনিক পাঠানোর সীমা','Daily send limit')}<input name="limit" type="number" min="0" max="2000" required value="${settings.limit}"></label>
  <p class="muted fine">${t(lang,'বাংলাদেশ সময় রাত ১২টায় হিসাব আবার শুরু হবে।','The cap resets at midnight in Bangladesh.')}</p>
  <div class="field-grid"><label>${t(lang,'ক্লাস শুরুর সাধারণ সময়','Default class start time')}<input name="start" type="time" required value="${settings.start}"></label>
  <label>${t(lang,'দেরির ছাড় (মিনিট)','Late grace (min)')}<input name="grace" type="number" min="0" max="120" required value="${settings.grace}"></label></div>
  <label>${t(lang,'হাজিরার বার্তা পাঠানোর আগে অপেক্ষা (মিনিট)','Wait before attendance alerts (min)')}<input name="delay" type="number" min="0" max="120" required value="${settings.delay}"></label>
  <button class="primary">${t(lang,'সেটিংস সংরক্ষণ','Save settings')}</button></form>
  <section class="panel"><h2>${t(lang,'সাম্প্রতিক বার্তা','Recent messages')}</h2>
  ${state.messages.length ? `<ul class="list message-list">${state.messages.slice(-50).reverse().map(message => `<li><div><strong>${label(lang,message.kind)}</strong><small>${esc(state.students.find(student => student.id === message.studentId)?.name)}</small></div><div>${badge(lang,message.status)}
  ${message.reason && Object.hasOwn(statuses,message.reason) ? `<small>${label(lang,message.reason)}</small>` : ''}</div></li>`).join('')}</ul>` : `<p class="muted">${t(lang,'বার্তার অবস্থা এখানে দেখা যাবে।','Alert status will appear here as messages are created.')}</p>`}</section></div>`;
}

function scheduleForm({ base, session, lang, day, group, early, grace }) {
  return `<details class="panel schedule"><summary>${t(lang,'এই শ্রেণির সময়সূচি','Class attendance schedule')}</summary>
  <form class="filter-bar" method="post" action="${base}/attendance">${csrf(session.csrf)}
  <input type="hidden" name="intent" value="schedule"><input type="hidden" name="group" value="${esc(group)}"><input type="hidden" name="day" value="${day}">
  <label>${t(lang,'শ্রেণি শুরুর সময়','Class start')}<input type="time" name="start" required value="${early}"></label>
  <label>${t(lang,'দেরির ছাড় (মিনিট)','Late grace (min)')}<input type="number" name="grace" min="0" max="120" required value="${grace}"></label>
  <button class="secondary">${t(lang,'সময় সংরক্ষণ','Save schedule')}</button>
  <label class="switch full-row"><input type="checkbox" name="useDefault"><span>${t(lang,'প্রতিষ্ঠানের সাধারণ সময় ব্যবহার করুন','Use the school default')}</span></label>
  </form></details>`;
}

function attendanceHistory({ base, lang, options, report, session, now }) {
  const { from, to, group, groups, status, valid } = options;
  const date = value => new Intl.DateTimeFormat(lang === 'en' ? 'en-BD' : 'bn-BD',{dateStyle:'medium',timeZone:'Asia/Dhaka'})
    .format(new Date(value+'T00:00:00+06:00'));
  const today = dhakaDay(now);
  const dateValue = value => /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '';
  const params = new URLSearchParams({ from, to, group, status, format: 'csv' });
  const go = label => `<a class="secondary" href="${base}/attendance?${esc(new URLSearchParams({group}))}">${label}</a>`;
  const select = (value, chosen) => value === chosen ? ' selected' : '';
  const heading = valid ? `<a class="secondary" href="${base}/attendance-report?${esc(params)}">${t(lang,'CSV ডাউনলোড','Download CSV')}</a>` : '';
  return intro(loc(lang,pages['attendance-report']),
    t(lang,'সর্বোচ্চ ৩১ দিনের উপস্থিতি দেখুন ও ডাউনলোড করুন।','View and export up to 31 days of attendance.'),heading) +
  `<form class="panel filter-bar history-filters" method="get" action="${base}/attendance-report">
    <label>${t(lang,'শুরুর তারিখ','From')}<input name="from" type="date" required max="${today}" value="${dateValue(from)}"></label>
    <label>${t(lang,'শেষ তারিখ','To')}<input name="to" type="date" required max="${today}" value="${dateValue(to)}"></label>
    <label>${t(lang,'শ্রেণি','Class')}<select name="group">
      ${session.group ? '' : `<option value="">${t(lang,'সব শ্রেণি','All classes')}</option>`}
      ${groups.map(name => `<option${select(name,group)}>${esc(name)}</option>`).join('')}</select></label>
    <label>${t(lang,'অবস্থা','Status')}<select name="status"><option value="">${t(lang,'সব অবস্থা','All statuses')}</option>
      ${attendanceStates.map(value => `<option value="${value}"${select(value,status)}>${label(lang,value)}</option>`).join('')}</select></label>
    <button class="primary">${t(lang,'প্রতিবেদন দেখুন','Show report')}</button></form>
  ${valid ? `<section class="stats">${attendanceStates.map(key => `<div class="stat"><span class="stat-dot dot-${key}"></span><span>${label(lang,key)}</span><strong>${n(lang,report.totals[key])}</strong></div>`).join('')}</section>
  <section class="panel"><div class="section-head"><h2>${t(lang,'হাজিরার রেকর্ড','Attendance records')} · ${n(lang,report.rows.length)}</h2>
  ${go(t(lang,'হাজিরা নিন','Mark attendance'))}</div>
  ${report.rows.length ? `<ul class="history-list">${report.rows.map(row => `<li><div><strong>${esc(row.name)}</strong>
    <small>${esc(row.group)}${row.roll ? ' · ' + t(lang,'রোল ','Roll ') + esc(row.roll) : ''}</small></div>
    <time datetime="${row.day}">${date(row.day)}</time><div>${badge(lang,row.status)}${row.arrival ? `<small>${esc(row.arrival)}</small>` : ''}</div></li>`).join('')}</ul>`
    : `<p class="muted">${t(lang,'এই সময়ে কোনো মিল পাওয়া যায়নি।','No matching attendance records in this period.')}</p>`}</section>`
    : `<p class="feedback error" role="alert">${t(lang,'বৈধ শ্রেণি ও সর্বোচ্চ ৩১ দিনের তারিখ নির্বাচন করুন।','Choose a valid class and a date range of up to 31 days.')}</p>`}`;
}
