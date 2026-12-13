const number = new Intl.NumberFormat(document.documentElement.lang === 'en' ? 'en-BD' : 'bn-BD');
const roster = document.querySelector('.roster');
const minutes = time => Number(time.slice(0,2)) * 60 + Number(time.slice(3));

function counts() {
  const totals = Object.fromEntries(['present','late','absent','excused','unmarked'].map(key => [key,0]));
  for (const row of roster.querySelectorAll('[data-attendance-row]')) {
    const checked = row.querySelector('input[type=radio]:checked');
    totals[checked?.value || 'unmarked']++;
  }
  for (const key of Object.keys(totals)) roster.querySelector('[data-count="' + key + '"]').textContent = number.format(totals[key]);
}

function arrivalStatus(row) {
  const arrival = row.querySelector('[data-arrival]');
  const previous = row.querySelector('input[type=radio]:checked');
  if (!arrival.value || ['absent','excused'].includes(previous?.value)) return;
  const status = minutes(arrival.value) > minutes(arrival.dataset.start) + Number(arrival.dataset.grace) ? 'late' : 'present';
  row.querySelector('input[value="' + status + '"]').checked = true;
}

if (roster) {
  roster.addEventListener('change', event => {
    const row = event.target.closest('[data-attendance-row]');
    if (!row) return;
    const arrival = row.querySelector('[data-arrival]');
    if (event.target.matches('[data-arrival]') || event.target.value === 'present') arrivalStatus(row);
    if (event.target.matches('[type=radio]') && ['absent','excused'].includes(event.target.value)) arrival.value = '';
    counts();
  });

  roster.querySelector('[data-mark-unmarked]').addEventListener('click', () => {
    for (const row of roster.querySelectorAll('[data-attendance-row]')) {
      if (!row.querySelector('input[type=radio]:checked')) row.querySelector('input[value=present]').checked = true;
    }
    counts();
  });
}

const filter = document.querySelector('[data-filter]');
if (filter) {
  filter.addEventListener('input', () => {
    const query = filter.value.trim().normalize('NFC').toLocaleLowerCase();
    for (const row of document.querySelector(filter.dataset.filter).children) {
      row.hidden = !row.textContent.normalize('NFC').toLocaleLowerCase().includes(query);
    }
  });
}

const group = document.querySelector('[data-fee-group]');
const student = document.querySelector('[data-fee-student]');
if (group && student) {
  group.addEventListener('change', () => { if (group.value) student.value = ''; });
  student.addEventListener('change', () => { if (student.value) group.value = ''; });
}
