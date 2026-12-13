import { dhakaDay } from './records.mjs';

const endpoint = 'https://api.mimsms.com/api/V2/SMS';

export function gatewayFor(config, id) {
  const profile = Object.hasOwn(config, id) && config[id];
  if (profile?.mode === 'simulate') return { mode: 'simulate' };
  if (profile?.mode === 'mimsms' && profile.userName && profile.apiKey && profile.senderName) return profile;
  return { mode: 'off' };
}

export async function submitSms(gateway, { phone, text }, request = fetch) {
  if (gateway.mode === 'simulate') return { status: 'simulated' };
  try {
    const response = await request(endpoint, {
      method: 'POST',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(9000),
      body: JSON.stringify({
        userName: gateway.userName,
        apiKey: gateway.apiKey,
        senderName: gateway.senderName,
        transactionType: 'T',
        mobileNumber: phone,
        message: text,
      }),
    });
    if (response.status >= 500) return { status: 'unknown' };
    const body = await response.json();
    if (response.ok && String(body.statusCode) === '200' && body.error_Data?.length === 0 && body.trxnId) {
      return { status: 'accepted', reference: String(body.trxnId).slice(0, 120) };
    }
    if (!response.ok || (body.statusCode && String(body.statusCode) !== '200') || body.error_Data?.length) {
      return { status: 'failed' };
    }
    return { status: 'unknown' };
  } catch {
    return { status: 'unknown' };
  }
}

export function usedToday(state, day = dhakaDay()) {
  return state.messages.reduce((used, message) => used + (message.attemptedDay === day ? 1 : 0), 0);
}

export function claimMessage(state, gateway, now = new Date()) {
  const day = dhakaDay(now);
  let changed = false;
  for (const message of state.messages) {
    if (message.status === 'sending') {
      // A restarted worker cannot know whether the gateway received the request.
      message.status = 'unknown';
      changed = true;
    }
    if (message.status !== 'queued' || message.readyAt > now.getTime()) continue;
    if (!state.settings.enabled || !state.settings[message.kind]) continue;
    const queuedAt = new Date(message.queuedAt);
    const expired = message.kind === 'fee'
      ? now.getTime() - queuedAt.getTime() >= 48 * 60 * 60 * 1000
      : dhakaDay(queuedAt) !== day;
    if (expired) {
      message.status = 'cancelled';
      message.reason = 'expired';
      changed = true;
      continue;
    }
    if (gateway.mode === 'off') continue;
    const student = state.students.find(row => row.id === message.studentId);
    if (!student?.phone || !student.sms) {
      message.status = 'skipped';
      message.reason = student?.phone ? 'optedOut' : 'noPhone';
      changed = true;
      continue;
    }
    if (usedToday(state, day) >= state.settings.limit) continue;
    message.status = 'sending';
    message.attemptedDay = day;
    message.attempts++;
    changed = true;
    return { changed, message, phone: student.phone };
  }
  return { changed };
}

export function smsWorker({ ids, store, config, request = fetch, clock = () => new Date() }) {
  let busy = false;
  return async function processMessages() {
    if (busy) return;
    busy = true;
    try {
      for (const id of ids()) {
        const state = store(id, 'school');
        if (!state) continue;
        const gateway = gatewayFor(config, id);
        const { changed, message, phone } = claimMessage(state, gateway, clock());
        if (changed) store(id, 'school', state);
        if (!message) continue;
        const result = await submitSms(gateway, { phone, text: message.text }, request);
        const latest = store(id, 'school');
        const claimed = latest.messages.find(row => row.id === message.id && row.status === 'sending');
        if (claimed) {
          Object.assign(claimed, result);
          store(id, 'school', latest);
        }
      }
    } finally {
      busy = false;
    }
  };
}
