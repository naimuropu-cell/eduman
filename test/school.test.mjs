import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assignFee, attendanceRevision, attendanceRoster, classSchedule, dhakaDay, mobile, saveAttendance, saveClassSchedule, saveSettings, schoolRecords } from '../src/school/records.mjs';
import { attendanceCsv, attendanceReport, reportOptions } from '../src/school/attendance-report.mjs';
import { claimMessage, smsWorker, submitSms, usedToday } from '../src/school/sms.mjs';

const now = new Date('2026-12-13T03:00:00.000Z');
const date = dhakaDay(now);
const midnight = new Date('2026-12-13T18:00:00.000Z');
const encode = fields => new URLSearchParams(fields);
const user = { username: 'teacher', group: 'Class A' };
const markSheet = (state, values, actor = user) => saveAttendance(state,encode({
  day:date, group:'Class A', ...values,
  revision: values.revision ?? attendanceRevision(state, values.day || date, values.group || 'Class A'),
}),actor,now);
const simulation = { mode: 'simulate' };
function setup() {
  const state = schoolRecords();
  state.settings.enabled = true;
  state.students = [
    { id: 'one', name: 'Sample One', group: 'Class A', phone: '8801700000001', sms: true },
    { id: 'two', name: 'Sample Two', group: 'Class A', phone: '8801700000002', sms: false },
    { id: 'three', name: 'Sample Three', group: 'Class B', phone: '8801700000003', sms: true },
  ];
  return state;
}

test('attendance applies the late threshold and cancels corrected alerts before dispatch', () => {
  const state = setup();
  const mark = { 'status.one':'present', 'arrival.one':'08:11', 'status.two':'absent', notify:'on' };
  markSheet(state,mark);
  assert.equal(state.attendance[date].one.status,'late');
  assert.equal(state.messages[0].status,'queued');
  assert.equal(state.messages[1].reason,'optedOut');
  assert.equal(claimMessage(state,simulation,now).message,undefined);
  markSheet(state,mark);
  assert.equal(state.messages.length,2);
  markSheet(state,{ 'status.one':'present', 'arrival.one':'08:07', notify:'on' });
  assert.equal(state.messages[0].status,'cancelled');
  assert.throws(() => markSheet(state,{group:'Class B','status.three':'absent'}), /badAttendance/);
});

test('fee assignments accept Bangla digits, deduplicate, and respect the Bangladesh daily cap', () => {
  const state = setup();
  state.settings.limit = 1;
  const fee = encode({ title:'পরীক্ষার ফি', group:'Class A', month:'2026-12', due:'2027-01-08', amount:'৫৫০.৫০', notify:'on' });
  assert.equal(mobile('+৮৮০১৭০০-০০০০০১'),'8801700000001');
  assert.equal(assignFee(state,fee,now),2);
  assert.equal(assignFee(state,fee,now),0);
  assert.equal(state.fees[0].paisa,55050);
  assert.equal(state.messages[1].reason,'optedOut');

  assert.equal(assignFee(state,encode({ title:'Tuition', student:'one', month:'2026-12', due:'2027-01-08', amount:'70', notify:'on' }),now),1);
  const result = claimMessage(state,simulation,now);
  assert.equal(result.message.kind,'fee');
  result.message.status = 'simulated';
  assert.equal(usedToday(state,date),1);
  assert.equal(claimMessage(state,simulation,new Date(midnight.getTime()-1)).message,undefined);
  assert.equal(claimMessage(state,simulation,midnight).message.text.includes('Tuition'),true);
  assert.equal(usedToday(state,dhakaDay(midnight)),1);
});

test('disabling an alert cancels queued work and stale attendance is dropped', () => {
  const state = setup();
  markSheet(state,{'status.one':'absent',notify:'on'});
  assert.equal(claimMessage(state,simulation,midnight).message,undefined);
  assert.equal(state.messages[0].reason,'expired');
  markSheet(state,{'status.one':'late','arrival.one':'08:20',notify:'on'});
  saveSettings(state,encode({ start:'09:00', grace:'১০',delay:'০',limit:'২০',enabled:'on',fee:'on'}));
  assert.equal(state.messages[1].status,'cancelled');
});

test('MiMSMS sends the documented transactional payload and distinguishes accepted from unknown', async () => {
  const gateway = { mode:'mimsms', userName:'sample@example.org', apiKey:'test-only', senderName:'Sample' };
  const message = { phone:'8801700000001', text:'পরীক্ষা' };
  const accepted = await submitSms(gateway,message,async (url, options) => {
    assert.equal(url,'https://api.mimsms.com/api/V2/SMS');
    assert.equal(options.method,'POST');
    assert.equal(options.redirect,'error');
    assert.deepEqual(JSON.parse(options.body),{ userName:'sample@example.org',apiKey:'test-only',senderName:'Sample',transactionType:'T',mobileNumber:message.phone,message:message.text });
    return Response.json({statusCode:'200',trxnId:'ref-01',error_Data:[]});
  });
  assert.deepEqual(accepted,{ status:'accepted',reference:'ref-01' });
  assert.deepEqual(await submitSms(gateway,message,async () => { throw new Error('Connection reset'); }),{status:'unknown'});
  assert.deepEqual(await submitSms(simulation,message,async () => assert.fail('No request in simulation')),{status:'simulated'});
});

test('each institution has its own queue and an interrupted submission is never sent twice', async () => {
  const first = setup();
  const second = setup();
  first.settings.delay = 0;
  second.settings.delay = 0;
  for (const state of [first, second]) markSheet(state,{'status.one':'absent',notify:'on'});
  first.messages[0].status = 'sending';
  first.messages[0].attemptedDay = date;
  const records = new Map([['one',first],['two',second]]);
  const store = (id,kind,value) => {
    assert.equal(kind,'school');
    if (value) records.set(id,structuredClone(value));
    else return structuredClone(records.get(id));
  };
  const run = smsWorker({ ids:() => ['one','two'], store, config:{one:simulation,two:simulation}, clock:() => now, request:async () => assert.fail('No network') });
  await run();
  await run();
  assert.equal(records.get('one').messages[0].status,'unknown');
  assert.equal(records.get('two').messages[0].status,'simulated');
  assert.equal(records.get('two').messages[0].attempts,1);
});

test('class schedule overrides the default, with a separate grace period per class', () => {
  const state = setup();
  saveClassSchedule(state,encode({group:'Class A',start:'09:30',grace:'৫'}));
  assert.deepEqual(classSchedule(state,'Class A'),{start:'09:30',grace:5});
  assert.deepEqual(classSchedule(state,'Class B'),{start:'08:00',grace:10});
  markSheet(state,{'status.one':'present','arrival.one':'09:35','status.two':'present','arrival.two':'09:36'});
  assert.equal(state.attendance[date].one.status,'present');
  assert.equal(state.attendance[date].two.status,'late');
  saveClassSchedule(state,encode({group:'Class A',useDefault:'on'}));
  assert.deepEqual(classSchedule(state,'Class A'),{start:'08:00',grace:10});
});

test('a stale sheet cannot overwrite a more recent mark or queue a message', () => {
  const state = setup();
  const revision = attendanceRevision(state,date,'Class A');
  markSheet(state,{'status.one':'present',revision});
  assert.notEqual(attendanceRevision(state,date,'Class A'),revision);
  assert.throws(() => markSheet(state,{'status.one':'absent',notify:'on',revision}),/attendanceChanged/);
  assert.equal(state.attendance[date].one.status,'present');
  assert.equal(state.messages.length,0);
  const current = attendanceRevision(state,date,'Class A');
  markSheet(state,{'status.one':'present',revision:current});
  assert.equal(attendanceRevision(state,date,'Class A'),current);
});

test('reports preserve recorded classes after a move and export safe Bangla CSV', () => {
  const state = setup();
  state.students[0].name = ' =SUM(1,1)';
  markSheet(state,{'status.one':'present','status.two':'absent'});
  markSheet(state,{group:'Class B','status.three':'present'},{username:'admin'});
  state.students[0].group = 'Class B';
  assert.ok(attendanceRoster(state,date,'Class A').some(student => student.id === 'one'));
  assert.ok(!attendanceRoster(state,date,'Class B').some(student => student.id === 'one'));
  const options = reportOptions(state,encode({from:date,to:date, group:'Class B',status:'present'}),'Class A',now);
  const report = attendanceReport(state,options);
  assert.equal(options.group,'Class A');
  assert.deepEqual(report.totals,{present:1,late:0,absent:1,excused:0});
  assert.equal(report.rows.length,1);
  assert.equal(report.rows[0].group,'Class A');
  assert.equal(report.rows[0].name,' =SUM(1,1)');
  const csv = attendanceCsv(report.rows,'bn');
  assert.equal(csv.charCodeAt(0),0xfeff);
  assert.match(csv,/"' =SUM\(1,1\)"/);
  assert.match(csv,/উপস্থিত/);
  assert.ok(!reportOptions(state,encode({from:'2026-01-01',to:date}),'',now).valid);
});
