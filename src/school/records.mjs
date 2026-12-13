import { randomUUID } from 'node:crypto';

const dhaka = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', dateStyle: 'short' });
const dhakaClock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export const dhakaDay = (date = new Date()) => dhaka.format(date);
export const dhakaTime = (date = new Date()) => dhakaClock.format(date);
export const smsKinds = ['absent', 'late', 'fee'];
export const attendanceStates = ['present', 'late', 'absent', 'excused'];
export const digits = value => String(value).replace(/[০-৯]/g, char => '০১২৩৪৫৬৭৮৯'.indexOf(char));
export const input = (fields, key) => (fields.get(key) || '').trim();
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const validClass = value => value.length > 0 && value.length <= 45;

export function mobile(value) {
  const formatted = digits(value).replace(/[\s()-]/g, '').replace(/^(?:\+?88|0088)/, '');
  return /^01\d{9}$/.test(formatted) ? '88' + formatted : '';
}

export function validDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function schoolRecords() {
  return {
    students: [], attendance: {}, attendanceRevisions: {}, classSchedules: {}, fees: [], messages: [],
    settings: { start: '08:00', grace: 10, enabled: false, absent: true, late: true, fee: true, limit: 30, delay: 5 },
  };
}

export function demoRecords() {
  const state = schoolRecords();
  state.students = [
    { id: 'sample-01', name: 'মাহির রহমান', group: 'তৃতীয় — ক', roll: '১', phone: '', sms: true },
    { id: 'sample-02', name: 'আয়েশা সিদ্দিকা', group: 'তৃতীয় — ক', roll: '২', phone: '', sms: true },
    { id: 'sample-03', name: 'তানভীর হাসান', group: 'তৃতীয় — ক', roll: '৩', phone: '', sms: true },
    { id: 'sample-04', name: 'নুসরাত জাহান', group: 'তৃতীয় — ক', roll: '৪', phone: '', sms: true },
    { id: 'sample-05', name: 'আরিফ হোসেন', group: 'তৃতীয় — ক', roll: '৫', phone: '', sms: true },
  ];
  return state;
}

function whole(fields, key, max) {
  const value = digits(input(fields, key));
  if (!/^\d{1,5}$/.test(value) || Number(value) > max) throw new Error('badSettings');
  return Number(value);
}

export function saveSettings(state, fields) {
  const start = input(fields, 'start');
  if (!timePattern.test(start)) throw new Error('badSettings');
  const grace = whole(fields, 'grace', 120);
  if (minutes(start) + grace >= 1440) throw new Error('badSettings');
  state.settings = {
    start, grace, delay: whole(fields, 'delay', 120), limit: whole(fields, 'limit', 2000),
    enabled: fields.has('enabled'), ...Object.fromEntries(smsKinds.map(kind => [kind, fields.has(kind)])),
  };
  for (const message of state.messages) {
    if (message.status === 'queued' && (!state.settings.enabled || !state.settings[message.kind])) message.status = 'cancelled';
  }
}

export function saveStudent(state, fields) {
  const id = input(fields, 'id');
  const existing = id && state.students.find(student => student.id === id);
  if (id && !existing) throw new Error('badStudent');
  const name = input(fields, 'name');
  const group = input(fields, 'group');
  const roll = input(fields, 'roll');
  const rawPhone = input(fields, 'phone');
  const phone = rawPhone ? mobile(rawPhone) : '';
  if (!name || name.length > 100 || !validClass(group) || roll.length > 16 || (rawPhone && !phone)) throw new Error('badStudent');
  if (roll && state.students.some(student => student.id !== id && student.group === group && digits(student.roll) === digits(roll))) throw new Error('duplicateRoll');
  const sms = fields.has('sms');
  const updated = { id: id || randomUUID(), name, group, roll, phone, sms };
  if (existing) Object.assign(existing, updated);
  else state.students.push(updated);
}

const minutes = value => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
export const isLate = (time, settings) => minutes(time) > minutes(settings.start) + settings.grace;

const classKey = group => JSON.stringify(group);
const sheetKey = (day, group) => JSON.stringify([day, group]);

export function attendanceRevision(state, day, group) {
  return state.attendanceRevisions?.[sheetKey(day, group)] || 'initial';
}

export function classSchedule(state, group) {
  return state.classSchedules?.[classKey(group)] || { start: state.settings.start, grace: state.settings.grace };
}

export function saveClassSchedule(state, fields) {
  const group = input(fields, 'group');
  const start = input(fields, 'start');
  if (!validClass(group) || !state.students.some(student => student.group === group)) throw new Error('badSchedule');
  state.classSchedules ||= {};
  if (fields.has('useDefault')) {
    delete state.classSchedules[classKey(group)];
  } else {
    if (!timePattern.test(start)) throw new Error('badSchedule');
    const grace = whole(fields, 'grace', 120);
    if (minutes(start) + grace >= 1440) throw new Error('badSchedule');
    state.classSchedules[classKey(group)] = { start, grace };
  }
}

export function attendanceRoster(state, day, group) {
  return state.students.filter(student => (state.attendance[day]?.[student.id]?.group || student.group) === group);
}

function messageBody(kind, student, context) {
  const bn = new Intl.NumberFormat('bn-BD', { maximumFractionDigits: 2 });
  const readableDate = new Intl.DateTimeFormat('bn-BD', { dateStyle: 'medium', timeZone: 'Asia/Dhaka' });
  const date = readableDate.format(new Date((context.day || context.due) + 'T00:00:00+06:00'));
  if (kind === 'fee') return student.name + ' এর ' + context.title + ': ' + bn.format(context.paisa / 100) + ' টাকা। শেষ তারিখ ' + date + '।';
  const status = kind === 'late' ? ' দেরিতে এসেছে (' + context.arrival.replace(/\d/g, digit => '০১২৩৪৫৬৭৮৯'[digit]) + ')।' : ' অনুপস্থিত ছিল।';
  return student.name + ' ' + date + status;
}

function enqueue(state, student, kind, source, context, now) {
  if (!state.settings.enabled || !state.settings[kind]) return;
  const key = kind + ':' + source;
  const previous = state.messages.find(message => message.key === key);
  if (previous && previous.status !== 'cancelled') return;
  const waiting = student.phone && student.sms ? 'queued' : 'skipped';
  const delay = kind === 'fee' ? 0 : state.settings.delay;
  const message = {
    id: previous?.id || randomUUID(), key, studentId: student.id, source, kind,
    status: waiting, reason: waiting === 'skipped' ? (student.phone ? 'optedOut' : 'noPhone') : '',
    text: messageBody(kind, student, context), queuedAt: now.toISOString(), readyAt: now.getTime() + delay * 60_000,
    attempts: 0, attemptedDay: '',
  };
  if (previous) Object.assign(previous, message);
  else state.messages.push(message);
}

export function saveAttendance(state, fields, current, now = new Date()) {
  const day = input(fields, 'day');
  const group = input(fields, 'group');
  const today = dhakaDay(now);
  if (!validDay(day) || day > today || !validClass(group)) throw new Error('badAttendance');
  if (current.group && current.group !== group) throw new Error('badAttendance');
  const roster = attendanceRoster(state, day, group);
  if (!roster.length) throw new Error('badAttendance');
  if (input(fields, 'revision') !== attendanceRevision(state, day, group)) throw new Error('attendanceChanged');
  const settings = classSchedule(state, group);
  const changes = roster.flatMap(student => {
    const choice = input(fields, 'status.' + student.id);
    const arrival = input(fields, 'arrival.' + student.id);
    if (!choice) return [];
    if (!attendanceStates.includes(choice) || (arrival && !timePattern.test(arrival))) throw new Error('badAttendance');
    const mayArrive = choice === 'present' || choice === 'late';
    const time = mayArrive ? arrival : '';
    const status = choice === 'present' && arrival && isLate(arrival, settings) ? 'late' : choice;
    if (status === 'late' && !time) throw new Error('lateTime');
    return [{ student, status, arrival: time }];
  });
  if (!changes.length) throw new Error('markFirst');

  state.attendance[day] ||= {};
  let edited = false;
  for (const { student, status, arrival } of changes) {
    const source = day + ':' + student.id;
    const before = state.attendance[day][student.id];
    const wasEdited = before?.status !== status || before?.arrival !== arrival;
    if (!wasEdited) continue;
    edited = true;
    state.attendance[day][student.id] = { status, arrival, group, by: current.username };
    for (const message of state.messages) {
      if (message.source === source && message.status === 'queued') {
        if (message.kind !== status || !fields.has('notify')) message.status = 'cancelled';
        else message.text = messageBody(status, student, { day, arrival });
      }
    }
    if (fields.has('notify') && day === today && (status === 'absent' || status === 'late')) {
      enqueue(state, student, status, source, { day, arrival }, now);
    }
  }
  if (edited) {
    state.attendanceRevisions ||= {};
    state.attendanceRevisions[sheetKey(day, group)] = randomUUID();
  }
}

export function assignFee(state, fields, now = new Date()) {
  const title = input(fields, 'title');
  const month = input(fields, 'month');
  const due = input(fields, 'due');
  const amount = digits(input(fields, 'amount'));
  const studentId = input(fields, 'student');
  const group = input(fields, 'group');
  const students = state.students.filter(student => studentId ? student.id === studentId : student.group === group);
  const [taka, fraction = ''] = amount.split('.');
  const paisa = Number(taka) * 100 + Number(fraction.padEnd(2, '0'));
  if (!title || title.length > 80 || !validDay(month + '-01') || !validDay(due) ||
      !/^\d{1,7}(?:\.\d{1,2})?$/.test(amount) || !paisa || !students.length) throw new Error('badFee');

  const titleKey = title.normalize('NFKC').replace(/\s+/g, ' ').toLowerCase();
  let count = 0;
  for (const student of students) {
    if (state.fees.some(fee => fee.studentId === student.id && fee.month === month && fee.titleKey === titleKey)) continue;
    const fee = { id: randomUUID(), studentId: student.id, title, titleKey, month, due, paisa };
    state.fees.push(fee);
    if (fields.has('notify')) enqueue(state, student, 'fee', fee.id, fee, now);
    count++;
  }
  return count;
}
