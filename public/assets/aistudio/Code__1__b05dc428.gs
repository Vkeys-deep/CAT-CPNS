// Simulasi CAT CPNS - Apps Script backend
// Deploy: Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone
const API_KEY = 'alfian1r';
const VERSION = 'cat-2';
const SHEET_RIWAYAT = 'Riwayat';

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// GET ?action=doc&id=DOC_ID&key=...  -> teks isi Google Doc
function keyOk_(k) { return String(k || '').trim() === API_KEY; }

function doGet(e) {
  const p = e.parameter || {};
  if (p.action === 'ping') return out({ ok: true, v: VERSION, keyOk: keyOk_(p.key) });
  if (!keyOk_(p.key)) return out({ ok: false, error: 'API key salah' });
  try {
    if (p.action === 'doc') {
      const text = readTabs_(DocumentApp.openById(p.id));
      return out({ ok: true, text: text });
    }
    if (p.action === 'history') {
      const sh = getSheet_();
      return out({ ok: true, rows: sh.getDataRange().getValues() });
    }
    return out({ ok: false, error: 'action tidak dikenal' });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

// POST (text/plain JSON) {action:'save', key, tgl, mode, skor, maks, lulus, detail}
function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (!keyOk_(d.key)) return out({ ok: false, error: 'API key salah' });
    if (d.action === 'save') {
      getSheet_().appendRow([d.tgl, d.mode, d.skor, d.maks, d.lulus ? 'Lulus' : 'Belum', d.detail]);
      return out({ ok: true });
    }
    return out({ ok: false, error: 'action tidak dikenal' });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_RIWAYAT);
  if (!sh) {
    sh = ss.insertSheet(SHEET_RIWAYAT);
    sh.appendRow(['Tanggal', 'Mode', 'Skor', 'Maks', 'Status', 'Detail']);
  }
  return sh;
}

// Baca SEMUA tab dokumen (termasuk sub-tab). Judul tab bernama #TWK / #TIU / #TKP / #SKB
// otomatis dijadikan penanda kategori, jadi isi tab tidak wajib diawali baris #TWK dst.
function readTabs_(doc) {
  const parts = [];
  const walk = function (tabs) {
    tabs.forEach(function (t) {
      const title = String(t.getTitle() || '').trim();
      const m = title.match(/^#?\s*(TWK|TIU|TKP|SKB)\b/i);
      const body = t.asDocumentTab().getBody().getText();
      parts.push((m ? '#' + m[1].toUpperCase() + '\n' : '') + body);
      walk(t.getChildTabs());
    });
  };
  walk(doc.getTabs());
  return parts.join('\n---\n');
}
