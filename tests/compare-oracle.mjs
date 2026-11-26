import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const [libDir, modPath] = process.argv.slice(2);
const orig = require(libDir + '/BalineseDate.js');
const util = require(libDir + '/BalineseDateUtil.js').BalineseDateUtil;
const me = await import(modPath);
let bad = 0, total = 0;
const norm = s => s.toLowerCase().replace(/[^a-z]/g, '');
for (let n = me.dayNumber(1970, 0, 1); n <= me.dayNumber(2060, 11, 31); n++) {
  const dt = me.dateOfDayNumber(n);
  const o = new orig.BalineseDate(dt);
  const m = me.baliDate(n);
  total++;
  const pairs = [
    ['wuku', o.wuku.name, m.wuku], ['tri', o.triWara.name, m.triWara],
    ['catur', o.caturWara.name, m.caturWara], ['panca', o.pancaWara.name, m.pancaWara],
    ['sad', o.sadWara.name, m.sadWara], ['sapta', o.saptaWara.name, m.saptaWara],
    ['asta', o.astaWara.name, m.astaWara], ['sanga', o.sangaWara.name, m.sangaWara],
    ['dasa', o.dasaWara.name, m.dasaWara], ['eka', o.ekaWara.name, m.ekaWara],
    ['dwi', o.dwiWara.name, m.dwiWara], ['ingkel', o.ingkel.name, m.ingkel],
    ['jejepan', o.jejepan.name, m.jejepan], ['lintang', o.lintang.name, m.lintang],
    ['pancasuda', o.pancaSuda.name, m.pancaSuda], ['rakam', o.rakam.name, m.rakam],
    ['ejr', o.ekaJalaRsi.name, m.ekaJalaRsi], ['pararasan', o.pararasan.name, m.pararasan],
    ['saka', o.saka, m.saka], ['sasih', o.sasih.name, m.sasih],
    ['sday', o.sasihDay.join('/'), m.sasihDays.join('/')], ['sinfo', o.sasihDayInfo.name, m.sasihDayInfo],
  ];
  const ro = util.getRahinan(o).map(r => norm(r.name)).sort().join(',');
  const canon = s => s.replace(/ \(.*\)/,'').replace(/^(Purnama|Tilem) .*/,'$1').replace('Tumpek Wariga','Tumpek Uduh').replace('Penyajaan','Penyajan').replace('Umanis Galungan','Manis Galungan');
  const rm = me.rahinan(n).map(canon).map(norm).sort().join(',');
  for (const [k, a, b] of pairs) if (String(a) !== String(b)) { if (bad++ < 15) console.log(dt.toDateString(), k, a, b); }
  if (bad < 15 && ro !== rm) { bad++; console.log(dt.toDateString(), 'rahinan', ro, '|', rm); }
}
console.log('days', total, 'mismatches', bad);
