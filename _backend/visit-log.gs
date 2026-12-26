/**
 * SitePilots visit log. Receives anonymous events from sitepilots.co.uk/restaurant-websites and keeps one row per visit.
 * No names, numbers, IP addresses or cookies. Run setup() once, then deploy as a web app (execute as me, access: anyone).
 * @OnlyCurrentDoc
 */
var HEAD = ['Time (UK)', 'Code', 'Came from', 'Keyword', 'Match', 'Device', 'Seconds', 'Read %', 'Answers tapped', 'Questions opened', 'Sites opened', 'WhatsApp button', 'Email', 'Pay', 'They messaged me? (y)', 'Became a client? (y)'];
var MAX = 20000;

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(); ss.setSpreadsheetTimeZone('Europe/London'); ss.setSpreadsheetLocale('en_GB'); ss.rename('SitePilots visit log');
  var v = ss.getSheetByName('Visits') || ss.insertSheet('Visits');
  v.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#ffdf6b').setWrap(true); v.setFrozenRows(1); v.setFrozenColumns(2);
  v.getRange('A:A').setNumberFormat('ddd d mmm, HH:mm');
  var s = ss.getSheetByName('Summary') || ss.insertSheet('Summary', 0); s.clear();
  s.getRange('A1:B9').setFormulas([
    ['="Last 14 days"', '=""'],
    ['="Visits"', '=COUNTIFS(Visits!A2:A,">="&NOW()-14)'],
    ['="Visits from Google Ads"', '=COUNTIFS(Visits!A2:A,">="&NOW()-14,Visits!C2:C,"google ads")'],
    ['="Pressed a WhatsApp button"', '=COUNTIFS(Visits!A2:A,">="&NOW()-14,Visits!L2:L,"?*")'],
    ['="Pressed email"', '=COUNTIFS(Visits!A2:A,">="&NOW()-14,Visits!M2:M,"yes")'],
    ['="Actually messaged me"', '=COUNTIFS(Visits!A2:A,">="&NOW()-14,Visits!O2:O,"y")'],
    ['="Became clients"', '=COUNTIFS(Visits!A2:A,">="&NOW()-14,Visits!P2:P,"y")'],
    ['="Visitors who press WhatsApp"', '=IFERROR(B4/B2,0)'],
    ['="Average time on page (seconds)"', '=IFERROR(ROUND(AVERAGEIFS(Visits!G2:G,Visits!A2:A,">="&NOW()-14)),0)']]);
  s.getRange('B8').setNumberFormat('0%'); s.getRange('A1').setFontWeight('bold').setFontSize(14);
  s.getRange('A12').setValue('By keyword, all time').setFontWeight('bold').setFontSize(14);
  s.getRange('A13').setFormula('=IFERROR(QUERY({Visits!D2:D,ARRAYFORMULA(IF(Visits!L2:L<>"",1,0)),ARRAYFORMULA(IF(Visits!O2:O="y",1,0)),ARRAYFORMULA(IF(Visits!P2:P="y",1,0))},"select Col1, count(Col1), sum(Col2), sum(Col3), sum(Col4) where Col1 <> \'\' group by Col1 order by sum(Col2) desc, count(Col1) desc label Col1 \'Keyword\', count(Col1) \'Visits\', sum(Col2) \'Pressed WhatsApp\', sum(Col3) \'Messaged\', sum(Col4) \'Clients\'",0),"No ad visits yet")');
  s.setColumnWidth(1, 280); s.setColumnWidths(2, 4, 130);
  var one = ss.getSheetByName('Sheet1'); if (one) ss.deleteSheet(one);
}

function clean_(x, n) { x = String(x == null ? '' : x).replace(/[\r\n\t]+/g, ' ').slice(0, n || 80); return /^[=+\-@]/.test(x) ? "'" + x : x; }
function add_(old, x) { x = clean_(x, 60); old = String(old || ''); return !x || old.split(', ').indexOf(x) > -1 ? old : (old ? old + ', ' : '') + x; }

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents), ref = String(d.ref || '');
    if (!/^[A-HJKMNP-Z2-9]{4}$/.test(ref)) return done_();
    var lock = LockService.getScriptLock(); lock.waitLock(15000);
    try {
      var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Visits'), last = sh.getLastRow(), row = 0;
      if (last > 1) { // newest first, and only the last 300 visits, so an old code can't be reopened
        var from = Math.max(2, last - 299), codes = sh.getRange(from, 2, last - from + 1, 1).getValues();
        for (var i = codes.length - 1; i >= 0; i--) if (codes[i][0] === ref) { row = from + i; break; }
      }
      if (!row) { if (last > MAX) return done_(); row = last + 1; }
      var r = sh.getRange(row, 1, 1, 14).getValues()[0];
      if (!r[1]) { r[0] = new Date(); r[1] = ref; }
      if (d.ev === 'view') { r[2] = clean_(d.src === 'google' ? 'google ads' : d.src, 60); r[3] = clean_(d.kw); r[4] = { e: 'exact', p: 'phrase', b: 'broad' }[d.mt] || ''; r[5] = clean_(d.dev, 10); }
      r[6] = Math.max(+r[6] || 0, Math.min(+d.sec || 0, 7200)); r[7] = Math.max(+r[7] || 0, Math.min(+d.read || 0, 100));
      if (d.ev === 'answer') r[8] = add_(r[8], d.what);
      if (d.ev === 'question') r[9] = add_(r[9], d.what);
      if (d.ev === 'example') r[10] = add_(r[10], d.what);
      if (d.ev === 'whatsapp') r[11] = add_(r[11], d.what);
      if (d.ev === 'email') r[12] = 'yes';
      if (d.ev === 'pay') r[13] = 'yes';
      sh.getRange(row, 1, 1, 14).setValues([r]);
    } finally { lock.releaseLock(); }
  } catch (x) { console.error(x); }
  return done_();
}
function doGet() { return done_(); }
function done_() { return ContentService.createTextOutput('ok'); }
