import { attendanceStates, dhakaDay, validDay } from './records.mjs';

export function attendanceGroups(state, assigned = '') {
  if (assigned) return [assigned];
  const groups = new Set(state.students.map(student => student.group));
  for (const day of Object.values(state.attendance)) {
    for (const row of Object.values(day)) if (row.group) groups.add(row.group);
  }
  return [...groups].sort((left, right) => left.localeCompare(right,'bn-BD',{numeric:true}));
}

export function reportOptions(state, query, assigned, now) {
  const today = dhakaDay(now);
  const sevenDays = dhakaDay(new Date(now.getTime() - 6 * 86400_000));
  const groups = attendanceGroups(state, assigned);
  const from = query.get('from') || sevenDays;
  const to = query.get('to') || today;
  const requested = query.get('group') || '';
  const group = assigned || requested;
  const status = query.get('status') || '';
  const valid = validDay(from) && validDay(to) && from <= to && to <= today &&
    Date.parse(to) - Date.parse(from) <= 30 * 86400_000 &&
    (!group || groups.includes(group)) && (!status || attendanceStates.includes(status));
  return { from, to, groups, group, status, valid };
}

export function attendanceReport(state, { from, to, group, status, valid }) {
  const totals = Object.fromEntries(attendanceStates.map(item => [item,0]));
  const rows = [];
  if (!valid) return { totals, rows };
  const students = new Map(state.students.map(student => [student.id,student]));
  for (const [day, records] of Object.entries(state.attendance).sort(([a],[b]) => b.localeCompare(a))) {
    if (day < from || day > to) continue;
    for (const [id, entry] of Object.entries(records)) {
      const student = students.get(id);
      const recordedGroup = entry.group || student?.group || '';
      if ((group && group !== recordedGroup) || !Object.hasOwn(totals,entry.status)) continue;
      totals[entry.status]++;
      if (status && entry.status !== status) continue;
      rows.push({ day, group: recordedGroup, name: student?.name || id, roll: student?.roll || '', status: entry.status, arrival: entry.arrival });
    }
  }
  return { totals, rows };
}

const csvLabels = {
  bn: ['তারিখ','শ্রেণি','শিক্ষার্থী','রোল','অবস্থা','প্রবেশের সময়'],
  en: ['Date','Class','Student','Roll','Status','Arrival time'],
};
const banglaStates = { present:'উপস্থিত', late:'দেরি', absent:'অনুপস্থিত', excused:'ছুটি' };

function csvCell(value) {
  const text = String(value ?? '');
  // Prevent spreadsheet apps from interpreting roster text as formulas.
  const formula = /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(text);
  return '"' + (formula ? "'" : '') + text.replace(/"/g,'""') + '"';
}

export function attendanceCsv(rows, lang) {
  const records = rows.map(row => [row.day,row.group,row.name,row.roll,lang === 'bn' ? banglaStates[row.status] : row.status,row.arrival]);
  return '\uFEFF' + [csvLabels[lang],...records].map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
