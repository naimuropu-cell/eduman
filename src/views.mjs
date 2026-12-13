import { copyFields, sections, themes } from './content.mjs';

const mainMenu = ['home', 'about', 'academics', 'blog', 'gallery', 'results', 'contact'];
const moreMenu = ['notices', 'teachers', 'achievements', 'archive', 'privacy', 'events', 'facilities'];
const escapeMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (value = '') => String(value).replace(/[&<>"']/g, char => escapeMap[char]);
const label = (pair, lang) => pair[lang === 'en' ? 1 : 0];
const translate = (value, lang) => esc(value?.[lang] || value?.bn || value?.en || '');
const visible = (site, page) => page === 'home' || site.pages[page]?.visible;
const root = (id) => '/schools/' + id;
const publicUrl = (id, page = 'home', lang = 'bn', theme) => {
  const path = root(id) + (page === 'home' ? '' : '/' + page);
  const params = new URLSearchParams();
  params.set('lang', lang);
  if (theme) params.set('theme', theme);
  return path + (params.size ? '?' + params : '');
};

function html(lang, title, body, className = '') {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title}</title><link rel="stylesheet" href="/assets/site.css"><script src="/assets/site.js" defer></script></head>
  <body class="${className}">${body}</body></html>`;
}

function header(site, id, page, lang, preview) {
  const t = (bn, en) => lang === 'en' ? en : bn;
  const url = (key) => publicUrl(id, key, lang, preview);
  const nav = (key) => `<a href="${esc(url(key))}"${page === key ? ' aria-current="page"' : ''}>${label(sections[key],lang)}</a>`;
  const other = moreMenu.filter(key => visible(site, key));
  return `<div class="utility"><div class="wrap">
  <span>${translate(site.address,lang)}</span>
  <a lang="${lang === 'en' ? 'bn' : 'en'}" href="${esc(publicUrl(id,page,lang === 'en' ? 'bn' : 'en',preview))}">${t('English','বাংলা')}</a></div></div>
  <header class="masthead"><div class="wrap masthead-inner">
  <a class="brand" href="${esc(url('home'))}">${site.logo ? `<img src="${esc(site.logo)}" alt="">` : `<span class="brand-icon" aria-hidden="true">✦</span>`}<strong>${translate(site.name,lang)}</strong></a>
  <nav aria-label="${t('প্রধান মেনু','Main menu')}">${mainMenu.filter(key => visible(site,key)).map(nav).join('')}
  ${other.length ? `<details><summary>${t('আরও','More')}</summary><div class="dropdown">${other.map(nav).join('')}</div></details>` : ''}
  </nav>${site.portalUrl ? `<a class="button compact" href="${esc(site.portalUrl)}">${t('পোর্টাল','Portal')}</a>` : ''}
  </div></header>`;
}

function cards(site, key, lang, limit = Infinity) {
  const rows = site.pages[key]?.items.slice(0, limit) || [];
  if (!rows.length) return '';
  return `<div class="cards ${key === 'gallery' ? 'gallery-grid' : ''}">${rows.map(row => `<article class="card">
  ${row.image ? `<img loading="lazy" src="${esc(row.image)}" alt="${translate(row.title,lang)}">` : ''}
  <div class="card-copy"><h3>${translate(row.title,lang)}</h3>${row.body.bn || row.body.en ? `<p>${translate(row.body,lang)}</p>` : ''}${row.video ? `<a href="${esc(row.video)}">${lang === 'en' ? 'Watch video' : 'ভিডিও দেখুন'}</a>` : ''}</div></article>`).join('')}</div>`;
}

function footer(site, id, lang, preview) {
  const year = new Intl.DateTimeFormat(lang, { year: 'numeric' }).format(new Date());
  return `<footer class="footer"><div class="wrap footer-inner"><div><strong>${translate(site.name,lang)}</strong><p>${translate(site.address,lang)}</p></div>
    <div>${['contact','privacy','admissions'].filter(key => visible(site,key)).map(key => `<a href="${esc(publicUrl(id,key,lang,preview))}">${label(sections[key],lang)}</a>`).join('')}
    <small>© ${year} ${translate(site.name,lang)}</small></div></div></footer>`;
}

export function publicPage(site, id, page, lang, preview, query) {
  const t = (bn,en) => lang === 'en' ? en : bn;
  const url = (key) => publicUrl(id, key, lang, preview);
  const primary = (key, text, extra = '') => visible(site,key) ? `<a class="button" href="${esc(url(key) + extra)}">${text}</a>` : '';
  const photo = site.photo ? `<figure class="hero-photo"><img src="${esc(site.photo)}" alt="${t('ক্যাম্পাসের ছবি','Campus image')}">${site.photo === '/assets/demo-campus.jpg' ? `<figcaption>${t('নমুনা ক্যাম্পাস ছবি','Illustrative campus image')}</figcaption>` : ''}</figure>` : '';
  let body;
  if (page === 'home') {
    body = `<section class="hero ${photo ? '' : 'no-photo'}"><div class="wrap hero-inner"><div class="hero-copy">
    ${site.admissionNote.bn || site.admissionNote.en ? `<p class="hero-note">${translate(site.admissionNote,lang)}</p>` : ''}
    <h1>${translate(site.headline,lang)}</h1><p class="lead">${translate(site.intro,lang)}</p>
    <div class="actions">${primary('admissions',t('ভর্তির তথ্য','Admissions'))}${visible(site,'contact') ? `<a class="button secondary" href="${esc(url('contact') + '#inquiry')}">${t('ক্যাম্পাস দেখুন','Visit the campus')}</a>` : ''}</div>
    </div>${photo}</div></section>
    ${visible(site,'facilities') && site.pages.facilities.items.length ? `<section class="feature-band"><div class="wrap feature-grid">${site.pages.facilities.items.slice(0,4).map(row => `<div><span aria-hidden="true">✦</span><strong>${translate(row.title,lang)}</strong></div>`).join('')}</div></section>` : ''}
    ${['academics','notices','blog'].filter(key => visible(site,key) && site.pages[key].items.length).map(key => `<section class="wrap content-section"><div class="section-header"><h2>${label(sections[key],lang)}</h2><a href="${esc(url(key))}">${t('সব দেখুন','View all')} <span aria-hidden="true">↗</span></a></div>${cards(site,key,lang,3)}</section>`).join('')}`;
  } else {
    const lead = `<section class="page-heading"><div class="wrap"><a href="${esc(url('home'))}">${label(sections.home,lang)}</a><h1>${label(sections[page],lang)}</h1></div></section>`;
    const contact = `<div class="contact-grid"><section class="card card-copy"><h2>${t('ক্যাম্পাস ও অফিস','Campus and office')}</h2>
      <p>${translate(site.address,lang)}</p><p>${translate(site.hours,lang)}</p>
      ${site.phone ? `<a class="button" href="tel:${esc(site.phone)}">${t('ফোন করুন','Call the school')}</a>` : ''}</section>
      <form id="inquiry" class="card card-copy form" method="post" action="${esc(url('contact'))}"><h2>${t('প্রশ্ন পাঠান','Send an inquiry')}</h2>
      ${query.has('sent') ? `<p class="feedback" role="status">${t('আপনার বার্তা পাঠানো হয়েছে।','Your message was sent.')}</p>` : ''}
      ${query.has('error') ? `<p class="feedback error" role="alert">${t('নাম, ফোন ও বার্তা যাচাই করে আবার পাঠান।','Check the name, phone number, and message, then try again.')}</p>` : ''}
      <label>${t('অভিভাবকের নাম','Guardian name')}<input name="name" autocomplete="name" required maxlength="100"></label>
      <label>${t('মোবাইল নম্বর','Mobile number')}<input name="phone" type="tel" autocomplete="tel" required maxlength="25"></label>
      <label>${t('আগ্রহী বিভাগ','Program of interest')}<select name="program"><option value="">${t('বিভাগ নির্বাচন করুন','Choose a program')}</option>${site.pages.academics.items.map(row => `<option>${translate(row.title,lang)}</option>`).join('')}</select></label>
      <label>${t('প্রশ্ন বা বার্তা','Question or message')}<textarea name="message" required maxlength="1500" rows="4"></textarea></label>
      <input name="company" tabindex="-1" autocomplete="off" class="honeypot" aria-hidden="true" aria-label="Company">
      <button class="button" type="submit">${t('বার্তা পাঠান','Send message')}</button></form></div>`;
    const results = site.resultsUrl
      ? `<a class="button" href="${esc(site.resultsUrl)}">${t('ফলাফল পোর্টাল খুলুন','Open results portal')}</a>`
      : `<p class="feedback">${t('অনলাইন ফলাফল এখনো চালু হয়নি।','Online results are currently unavailable.')}</p>`;
    let tools = '';
    if (page === 'contact') tools = contact;
    if (page === 'admissions') tools = primary('contact',t('ভর্তি সম্পর্কে জিজ্ঞাসা করুন','Ask about admission'),'#inquiry');
    if (page === 'results' || page === 'archive') tools = results;
    body = lead + `<div class="wrap content-section page-content">${cards(site,page,lang)}${tools || (!site.pages[page].items.length ? `<p>${t('নতুন তথ্য শিগগিরই প্রকাশিত হবে।','Updates will appear here when published.')}</p>` : '')}</div>`;
  }
  const title = (page === 'home' ? '' : label(sections[page],lang) + ' · ') + translate(site.name,lang);
  return html(lang,title,header(site,id,page,lang,preview) + `<main>${body}</main>` + footer(site,id,lang,preview), 'theme-' + (preview || site.theme));
}

function textField(name, title, value, type = 'text') {
  return `<label>${title}${type === 'textarea' ? `<textarea name="${name}" rows="3" maxlength="2500">${esc(value)}</textarea>` : `<input name="${name}" type="${type}" value="${esc(value)}" maxlength="${type === 'password' ? 256 : 250}">`}</label>`;
}

function mediaField(name, title, value) {
  return `<div class="media-field"><label>${title}<input data-file-input type="file" accept="image/jpeg,image/png,image/webp"></label><input name="${name}" type="hidden" value="${esc(value)}"><span data-file-status role="status">${value ? 'একটি ছবি যুক্ত আছে' : ''}</span><button type="button" data-remove-image class="text-button">ছবি সরান</button></div>`;
}

export function editorPage(site, id, token, status, messages) {
  const path = root(id) + '/manage';
  const basic = Object.entries(copyFields).map(([field, title]) => `<div class="field-pair">${textField(field + '.bn',title[0],site[field].bn,field === 'intro' ? 'textarea' : 'text')}${textField(field + '.en',title[1],site[field].en,field === 'intro' ? 'textarea' : 'text')}</div>`).join('');
  const rows = (section, current) => `<details class="edit-section"><summary>${sections[section][0]}</summary>
  <label class="check"><input type="checkbox" name="${section}.visible"${current.visible ? ' checked' : ''}> ওয়েবসাইটে দেখান</label>
  <div data-items>${current.items.map((row,index) => editorItem(section,index,row)).join('')}</div>
  <template>${editorItem(section,'ITEM',{title:{bn:'',en:''},body:{bn:'',en:''}})}</template>
  <button class="button secondary" type="button" data-add>নতুন লেখা যোগ করুন</button></details>`;
  const themeList = Object.entries(themes).map(([key, names]) => `<div class="theme-option theme-${key}">
  <span class="theme-sample" aria-hidden="true"></span><label class="check"><input type="radio" name="theme" value="${key}"${key === site.theme ? ' checked' : ''}> ${names[0]}</label>
  <a href="${esc(publicUrl(id,'home','bn',key))}" target="_blank" rel="noopener">প্রিভিউ খুলুন <span aria-hidden="true">↗</span><span class="sr-only"> ${names[0]}</span></a></div>`).join('');
  return html('bn','ওয়েবসাইট সম্পাদনা · ' + translate(site.name,'bn'),`<main class="wrap editor">
  <div class="editor-heading"><div><p>${translate(site.name,'bn')}</p><h1>ওয়েবসাইট সম্পাদনা</h1></div><a href="${root(id)}" class="button secondary">ওয়েবসাইট দেখুন</a><form method="post" action="${root(id)}/logout"><input type="hidden" name="token" value="${token}"><button class="button secondary" type="submit">সাইন আউট</button></form></div>
  ${status ? `<p class="feedback ${status === 'error' ? 'error' : ''}" role="status">${status === 'saved' ? 'পরিবর্তন প্রকাশিত হয়েছে।' : 'পরিবর্তন সংরক্ষণ হয়নি। শিরোনাম, লিংক বা ছবির আকার যাচাই করুন।'}</p>` : ''}
  <form method="post" action="${path}" class="edit-form"><input type="hidden" name="token" value="${token}">
  <details class="edit-section" open><summary>থিম নির্বাচন</summary><div class="theme-options">${themeList}</div></details>
  <details class="edit-section"><summary>প্রতিষ্ঠানের তথ্য ও প্রচ্ছদ</summary>${basic}
  <div class="field-pair">${textField('phone','ফোন নম্বর',site.phone,'tel')}${textField('resultsUrl','ফলাফল পোর্টালের HTTPS লিংক',site.resultsUrl,'url')}${textField('portalUrl','স্কুল অ্যাপের HTTPS লিংক',site.portalUrl,'url')}</div>
  <div class="field-pair">${mediaField('logo','লোগো আপলোড',site.logo)}${mediaField('photo','প্রচ্ছদের ছবি আপলোড',site.photo)}</div></details>
  ${Object.entries(site.pages).map(([key,current]) => rows(key,current)).join('')}
  <div class="save-bar"><button class="button" type="submit">পরিবর্তন প্রকাশ করুন</button></div></form>
  <section class="inbox"><h2>ওয়েবসাইটের বার্তা</h2>
  ${messages.length ? messages.map(message => `<article class="card card-copy"><h3>${esc(message.name)}</h3><a href="tel:${esc(message.phone)}">${esc(message.phone)}</a><p>${esc(message.program)}</p><p>${esc(message.message)}</p><time datetime="${esc(message.at)}">${new Intl.DateTimeFormat('bn-BD',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Dhaka'}).format(new Date(message.at))}</time></article>`).join('') : '<p>এখনো কোনো বার্তা আসেনি।</p>'}</section>
  </main>`,'management');
}

function editorItem(section,index,row) {
  const key = section + '.' + index;
  return `<fieldset data-item><legend>প্রকাশনার লেখা</legend><div class="field-pair">
  ${textField(key + '.title.bn','শিরোনাম',row.title.bn)}${textField(key + '.title.en','Title in English',row.title.en)}
  ${textField(key + '.body.bn','বিবরণ',row.body.bn,'textarea')}${textField(key + '.body.en','Description in English',row.body.en,'textarea')}</div>
  ${section === 'gallery' ? mediaField(key + '.image','গ্যালারির ছবি',row.image) + textField(key + '.video','ভিডিওর HTTPS লিংক',row.video,'url') : ''}
  <button type="button" data-remove class="text-button">লেখাটি সরান</button></fieldset>`;
}

export function signIn(site, id, message) {
  return html('bn','ওয়েবসাইটে প্রবেশ',`<main class="wrap login"><h1>ওয়েবসাইট সম্পাদনা</h1><p>${translate(site.name,'bn')}</p>
  ${message ? `<p class="feedback error" role="alert">${esc(message)}</p>` : ''}
  <form method="post" action="${root(id)}/login" class="form">${textField('password','ওয়েবসাইট সম্পাদনার পাসওয়ার্ড','','password')}
  <button class="button" type="submit">প্রবেশ করুন</button></form><p><a href="${root(id)}">ওয়েবসাইটে ফিরুন</a></p></main>`,'management');
}

export function directory(sites) {
  return html('bn','YES EDU Lite · স্কুলের ওয়েবসাইট',`<main class="wrap editor"><p class="product-name">YES EDU Lite</p><h1>প্রতিষ্ঠানের ওয়েবসাইট</h1><div class="cards">${Object.entries(sites).map(([id,site]) => `<article class="card card-copy"><h2>${translate(site.name,'bn')}</h2><p>${translate(site.address,'bn')}</p><div class="actions"><a class="button" href="${root(id)}">ওয়েবসাইট দেখুন</a><a class="button secondary" href="${root(id)}/manage">সম্পাদনা</a><a class="button secondary" href="${root(id)}/app">স্কুল অ্যাপ</a></div></article>`).join('')}</div></main>`,'management');
}
