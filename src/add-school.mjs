import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { copyFields, demoSites, sections, themes } from './content.mjs';

const [id, nameBn, nameEn = '', theme = 'heritage'] = process.argv.slice(2);
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id || '') || id.length > 63 || !nameBn?.trim() ||
    nameBn.length > 250 || nameEn.length > 250 || Object.hasOwn(demoSites,id) || !Object.hasOwn(themes,theme)) {
  console.error('Usage: npm run add-school -- school-slug "বাংলা নাম" "English name" [heritage|campus|editorial|modern|garden]');
  process.exit(1);
}

const fields = Object.fromEntries(Object.keys(copyFields).map(key => [key,{bn:'',en:''}]));
const name = { bn:nameBn.trim(), en:nameEn.trim() };
const pages = Object.fromEntries(Object.keys(sections).filter(key => key !== 'home')
  .map(key => [key,{visible:key === 'contact',items:[]}]));
const site = { ...fields, name, headline:name, theme, pages, phone:'', photo:'', logo:'', resultsUrl:'', portalUrl:'' };
const dataPath = resolve(process.env.YES_EDU_DATA_DIR || 'data');
try {
  mkdirSync(dataPath, { recursive:true, mode:0o700 });
  writeFileSync(resolve(dataPath, id + '.registration.json'),JSON.stringify(site,null,2),{flag:'wx',mode:0o600});
  console.log('Website created at /schools/' + id);
} catch (error) {
  console.error(error.code === 'EEXIST' ? 'A school with that slug already exists.' : error.message);
  process.exit(1);
}
