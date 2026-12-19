import {
  CatConfig,
  Category,
  ExamMode,
  PromptSettings,
  Question,
} from '../types/cat';

export const DEFAULT_API =
  'https://script.google.com/macros/s/AKfycbyigUxJBBHx9BiDpgD4F9NgWxs8-Lr8sd4b5jkVkjIx77d4lC-FQ6qi2Jp6iGu7XwJY/exec';

// Ubah ke false jika ingin mengosongkan default key & link Google Doc langsung dari kode.
export const USE_DEFAULT_SOURCES = true;

export const DEFAULT_KEY = USE_DEFAULT_SOURCES ? 'alfian1r' : '';

export const DEFAULT_DOCS: { label: string; url: string }[] = USE_DEFAULT_SOURCES
  ? [
      {
        label: 'Bank Soal 1',
        url: 'https://docs.google.com/document/d/1Ae9ppIPlpO-6XnfdInA8zuuIZMJRmy2b99cldBeqd_4/edit?usp=drivesdk',
      },
      {
        label: 'Bank Soal 2',
        url: 'https://docs.google.com/document/d/1rw-X9t7g2JpHeM_7ZI2xocmZUO5-ChbuJp0e9Fh9sns/edit?usp=drivesdk',
      },
    ]
  : [];

export const VIDEO_URL = '';

export const DEFAULT_TARGETS: Record<ExamMode, number> = {
  SKD: 400,
  TWK: 105,
  TIU: 125,
  TKP: 185,
  SKB: 350,
};

export const DEFAULT_CONFIG: CatConfig = {
  mode: 'SKD',
  order: 'cat',
  validate: 'end',
  durs: { SKD: 100, TWK: 27, TIU: 32, TKP: 41, SKB: 90 },
  n: { TWK: 30, TIU: 35, TKP: 45, SKB: 100 },
  pg: { TWK: 65, TIU: 80, TKP: 166, SKB: 0 },
  target: 400,
  targets: { ...DEFAULT_TARGETS },
  skbInstansi: 'ALL',
  api: '',
  key: DEFAULT_KEY,
  docs: DEFAULT_DOCS,
  paste: '',
};

export const DEMO_TEXT = `#TWK
Pancasila sebagai dasar negara tercantum dalam ...
A. Pembukaan UUD 1945
B. Batang Tubuh UUD 1945
C. Penjelasan UUD 1945
D. Ketetapan MPR
E. Undang-Undang
Jawaban: A
Pembahasan: Rumusan Pancasila terdapat pada alinea keempat Pembukaan UUD 1945.
Detail: Pembukaan UUD 1945 memuat tujuan negara, dasar negara, dan bentuk negara.
Opsi A: Benar, alinea keempat Pembukaan.
Opsi B: Salah, Batang Tubuh berisi pasal-pasal.
Opsi C: Salah, Penjelasan menguraikan pasal.
Opsi D: Salah, TAP MPR adalah produk hukum turunan.
Opsi E: Salah, UU berada di bawah UUD.
---
#TIU
Jika 3x + 5 = 20, maka nilai x adalah ...
A. 3
B. 4
C. 5
D. 6
E. 7
Jawaban: C
Hitungan: 3x + 5 = 20
3x = 20 - 5 = 15
x = 15 / 3 = 5
Pembahasan: Pindahkan konstanta ke ruas kanan, lalu bagi dengan koefisien x.
Opsi A: x=3 menghasilkan 14.
Opsi B: x=4 menghasilkan 17.
Opsi C: x=5 menghasilkan 20, tepat.
Opsi D: x=6 menghasilkan 23.
Opsi E: x=7 menghasilkan 26.
---
#TKP
Hujan yang turun membuat lantai kantor menjadi licin dan kotor. Maka agar pelanggan merasa nyaman yang perlu Anda lakukan adalah ...
A. Menjaga kebersihan lantai agar tetap kering
B. Membuat jalur darurat agar pelanggan tetap nyaman
C. Menyediakan tempat penitipan alas kaki
D. Memasang kardus di sepanjang jalan agar lantai tetap kering
E. Melarang setiap karyawan atau pengunjung masuk kantor dalam keadaan basah
Skor: A=5,B=3,C=2,D=4,E=1
Pembahasan: Pelayanan terbaik adalah solusi langsung yang menjaga keselamatan dan kenyamanan tanpa membatasi pelanggan.
Opsi A: Paling proaktif dan menyentuh akar masalah.
Opsi B: Baik, tetapi tidak menyelesaikan lantai licin.
Opsi C: Kurang relevan dengan masalah lantai.
Opsi D: Membantu, tetapi bersifat sementara.
Opsi E: Menghambat pelayanan.`;

export const FORMAT_EXAMPLE = [
  '#TIU',
  'Jika 3x + 5 = 20, maka nilai x adalah ...',
  'A. 3',
  'B. 4',
  'C. 5',
  'D. 6',
  'E. 7',
  'Jawaban: C',
  'Pembahasan: Pindahkan konstanta ke ruas kanan, lalu bagi dengan koefisien x.',
  'Hitungan: 3x + 5 = 20',
  '3x = 20 - 5 = 15',
  'x = 15 / 3 = 5',
  'Detail: Paragraf pertama penjelasan konsep.',
  'Paragraf kedua boleh ditulis di baris baru, tanpa awalan.',
  'Opsi A: x=3 menghasilkan 14, bukan 20.',
  'Opsi B: x=4 menghasilkan 17.',
  'Opsi C: x=5 menghasilkan 20, tepat.',
  'Opsi D: x=6 menghasilkan 23.',
  'Opsi E: x=7 menghasilkan 26.',
  '---',
  '#TKP',
  'Hujan membuat lantai kantor licin. Agar pelanggan nyaman, yang Anda lakukan adalah ...',
  'A. Menjaga lantai tetap kering',
  'B. Membuat jalur darurat',
  'C. Menyediakan tempat penitipan alas kaki',
  'D. Memasang kardus di sepanjang jalan',
  'E. Melarang pengunjung masuk',
  'Skor: A=5,B=3,C=2,D=4,E=1',
  'Pembahasan: Solusi terbaik menjaga keselamatan tanpa membatasi pelanggan.',
  'Opsi A: Skor 5, paling proaktif.',
  'Opsi B: Skor 3, belum menyelesaikan lantai licin.',
  'Opsi C: Skor 2, kurang relevan.',
  'Opsi D: Skor 4, membantu tetapi sementara.',
  'Opsi E: Skor 1, menghambat pelayanan.',
].join('\n');

export function readStorage<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export interface SkippedBlock {
  blockNo: number;
  cat: Category;
  reason: string;
  preview: string;
}

export function parseQuestionsWithReport(
  text: string,
  src: string,
): { questions: Question[]; skipped: SkippedBlock[] } {
  const out: Question[] = [];
  const skipped: SkippedBlock[] = [];
  let cat: Category = 'TWK';

  text
    .replace(/\r/g, '')
    .split(/^\s*-{3,}\s*$/m)
    .forEach((block, blockIdx) => {
      const q: Question = {
        cat,
        opt: {},
        note: {},
        src,
        soal: '',
      };
      let field = 'soal';
      let m: RegExpMatchArray | null;

      block.split('\n').forEach((rawLine) => {
        const l = rawLine.trim();
        if (!l) return;

        if ((m = l.match(/^#\s*(TWK|TIU|TKP|SKB)\b/i))) {
          cat = m[1].toUpperCase() as Category;
          q.cat = cat;
          return;
        }
        if ((m = l.match(/^Kategori\s*[:=]\s*(\w+)/i))) {
          const parsedCat = m[1].toUpperCase();
          if (
            parsedCat === 'TWK' ||
            parsedCat === 'TIU' ||
            parsedCat === 'TKP' ||
            parsedCat === 'SKB'
          ) {
            q.cat = parsedCat;
          }
          return;
        }
        if ((m = l.match(/^(?:Jabatan|Formasi|Instansi)\s*[:=]\s*(.+)/i))) {
          q.instansi = m[1].trim();
          return;
        }
        if ((m = l.match(/^Opsi\s*([A-E])\s*[:=]\s*(.*)/i))) {
          const letter = m[1].toUpperCase();
          field = 'n' + letter;
          q.note[letter] = m[2];
          return;
        }
        if ((m = l.match(/^Jawaban\s*[:=]\s*([A-E])/i))) {
          q.jawab = m[1].toUpperCase();
          field = '';
          return;
        }
        if ((m = l.match(/^Skor\s*[:=]\s*(.*)/i))) {
          const skorMap: Record<string, number> = {};
          m[1].replace(/([A-E])\s*=\s*(\d)/gi, (_, k: string, v: string) => {
            skorMap[k.toUpperCase()] = Number(v);
            return '';
          });
          q.skor = skorMap;
          field = '';
          return;
        }
        if ((m = l.match(/^(Pembahasan|Hitungan|Detail)\s*[:=]\s*(.*)/i))) {
          const key = m[1].toLowerCase() as 'pembahasan' | 'hitungan' | 'detail';
          field = key;
          q[key] = m[2];
          return;
        }
        if ((m = l.match(/^([A-E])[.)]\s+(.*)/))) {
          const letter = m[1];
          q.opt[letter] = m[2];
          field = 'o' + letter;
          return;
        }

        if (field === 'soal') {
          q.soal += (q.soal ? ' ' : '') + (q.soal ? l : l.replace(/^\d+[.)]\s+/, ''));
        } else if (field[0] === 'o') {
          q.opt[field[1]] += ' ' + l;
        } else if (field[0] === 'n' && field.length === 2) {
          q.note[field[1]] += ' ' + l;
        } else if (field === 'pembahasan' || field === 'hitungan' || field === 'detail') {
          q[field] = (q[field] ? q[field] + '\n' : '') + l;
        }
      });

      const optCount = Object.keys(q.opt).length;
      if (q.soal && optCount > 1 && (q.jawab || q.skor)) {
        if (!q.jawab && q.skor) {
          const sorted = Object.keys(q.skor).sort(
            (a, b) => (q.skor?.[b] ?? 0) - (q.skor?.[a] ?? 0),
          );
          q.jawab = sorted[0];
        }
        out.push(q);
      } else if (q.soal.trim()) {
        const reason =
          optCount <= 1
            ? 'Opsi jawaban (A–E) tidak terdeteksi atau kurang dari 2'
            : 'Kunci jawaban (Jawaban:/Skor:) tidak ditemukan';
        const cleanPreview = q.soal
          .replace(/<svg\b[\s\S]*?<\/svg>/gi, '[SVG]')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 90);
        skipped.push({
          blockNo: blockIdx + 1,
          cat: q.cat,
          reason,
          preview: cleanPreview,
        });
      }
    });

  return { questions: out, skipped };
}

export function parseQuestions(text: string, src: string): Question[] {
  return parseQuestionsWithReport(text, src).questions;
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length; i > 1; i--) {
    const j = Math.floor(Math.random() * i);
    [arr[i - 1], arr[j]] = [arr[j], arr[i - 1]];
  }
  return arr;
}

export function getPoints(q: Question, ans?: string): number {
  if (!ans) return 0;
  if (q.skor) return q.skor[ans] ?? 0;
  if (ans === q.jawab) return 5;
  return q.cat === 'TKP' ? 1 : 0;
}

export function getMaxPoints(q: Question): number {
  if (q.skor) {
    const vals = Object.values(q.skor);
    return vals.length ? Math.max(...vals) : 5;
  }
  return 5;
}

export function getCategoriesForMode(mode: ExamMode): Category[] {
  return mode === 'SKD' ? ['TWK', 'TIU', 'TKP'] : [mode];
}

export function getSkbInstansiList(bank: Question[]): string[] {
  const seen = new Set<string>();
  bank.forEach((q) => {
    if (q.cat === 'SKB') {
      const label = (q.instansi || q.src || '').trim();
      if (label) seen.add(label);
    }
  });
  return Array.from(seen).sort((a, b) => a.localeCompare(b, 'id-ID'));
}

export function getSkbQuestionsForInstansi(
  bank: Question[],
  skbInstansi: string,
): Question[] {
  return bank.filter((q) => {
    if (q.cat !== 'SKB') return false;
    if (!skbInstansi || skbInstansi === 'ALL') return true;
    const label = (q.instansi || q.src || '').trim();
    return label.toLowerCase() === skbInstansi.trim().toLowerCase();
  });
}

export function buildExamQuestions(bank: Question[], cfg: CatConfig): Question[] {
  const cats = getCategoriesForMode(cfg.mode);
  const parts = cats.map((cat) => {
    let items =
      cat === 'SKB'
        ? getSkbQuestionsForInstansi(bank, cfg.skbInstansi)
        : bank.filter((q) => q.cat === cat);
    if (cfg.order !== 'bank') {
      items = shuffleArray(items);
    }
    return items.slice(0, cfg.n[cat]);
  });

  return cfg.order === 'random' ? shuffleArray(parts.flat()) : parts.flat();
}

export function formatMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function buildPromptText(pr: PromptSettings): string {
  const k = pr.k;
  const sk = k === 'SKB';
  const all = k === 'SKD';
  const cs: Category[] = all ? ['TWK', 'TIU', 'TKP'] : [k];
  const tp = (pr.topik || '').trim();
  const bid = (pr.bid || '').trim();

  const topik = tp
    ? 'topik: ' + tp
    : 'topik dibebaskan kepadamu: pilih sendiri topik yang beragam dan sebarkan merata di seluruh sub-materi kisi-kisi, jangan mengulang topik yang sama, dan variasikan konsep, studi kasus, serta tingkat jebakan';

  const kunci = all
    ? 'TWK dan TIU: tulis "Jawaban: X" (satu huruf A-E). TKP: JANGAN tulis Jawaban, tulis "Skor: A=5,B=3,C=2,D=4,E=1" (nilai 1-5, tiap nilai dipakai sekali, 5 = paling tepat)'
    : k === 'TKP'
      ? 'Skor: A=5,B=3,C=2,D=4,E=1 (TKP: JANGAN tulis Jawaban. Tiap opsi diberi nilai 1-5, tiap nilai dipakai sekali, 5 = paling tepat)'
      : 'Jawaban: X (satu huruf A-E)';

  const isi: Record<Category, string> = {
    TWK: 'Nasionalisme, integritas, bela negara, empat konsensus kebangsaan (Pancasila, UUD NRI 1945, NKRI, Bhinneka Tunggal Ika), dan Bahasa Indonesia (EYD V & kalimat efektif). Sebutkan dasar hukum atau pasal di Detail bila ada.',
    TIU: 'Verbal (silogisme, penalaran induktif sebagai pengganti analogi kata, analitis), numerik (berhitung dasar, deret angka, perbandingan kuantitatif 2-3 data, soal cerita), dan figural (serial gambar, analogi gambar, penalaran matriks sebagai pengganti ketidaksamaan gambar). Untuk rumus matematika, gunakan simbol Unicode rapi (×, ÷, ², ³, π, √, ≤, ≥, atau pecahan seperti 7/8) atau LaTeX $...$ ringkas (web otomatis merendernya rapi). Untuk soal figural bergambar, WAJIB sertakan tag <svg> satu baris yang valid dengan width, height, viewBox, dan stroke/fill kontras tinggi (#1e293b) tanpa script/link luar: tulis "<br><svg ...>...</svg>" di akhir teks soal dan "<svg ...>...</svg>" pada setiap opsi A. sampai E. (gunakan kutip lurus ", jangan pecah baris di dalam tag <svg>). Untuk soal hitungan, Hitungan wajib langkah demi langkah.',
    TKP: 'Situasi kerja nyata dengan semua opsi masuk akal tetapi berbeda kualitas: pelayanan publik, jejaring kerja, sosial budaya, TIK (literasi digital & keamanan data), profesionalisme, dan anti-radikalisme. Pembahasan menjelaskan mengapa urutan skornya demikian.',
    SKB:
      'Soal teknis sesuai jabatan/formasi' +
      (bid ? ' ' + bid : ' Pengadministrasi Perkantoran') +
      ': tata naskah dinas, kearsipan (UU 43/2009, JRA, SRIKANDI), otomasi perkantoran (Word/Excel/email BCC), administrasi kepegawaian (UU 20/2023 & PP 94/2021), keuangan dasar/bea meterai, BMN, dan pelayanan publik (UU 25/2009). Cantumkan baris "Jabatan: ' +
      (bid || 'Pengadministrasi Perkantoran') +
      '" tepat di bawah #SKB agar dropdown jabatan/formasi di web otomatis mengenalinya.',
  };

  const ex = k === 'TKP' ? 'Skor: A=5,B=3,C=2,D=4,E=1' : 'Jawaban: C';
  const exOpts = ['A. ...', 'B. ...', 'C. ...', 'D. ...', 'E. ...'];
  const exNote = [
    'Pembahasan: ...',
    'Detail: paragraf pertama.',
    'paragraf kedua.',
    'Opsi A: ...',
    'Opsi B: ...',
    'Opsi C: ...',
    'Opsi D: ...',
    'Opsi E: ...',
  ];

  const example = all
    ? [
        '#TWK',
        'Teks soal ...',
        ...exOpts,
        'Jawaban: C',
        ...exNote,
        '---',
        '(soal TWK berikutnya, lalu TIU, lalu TKP, dengan bentuk yang sama)',
        '---',
        '#TKP',
        'Teks soal ...',
        ...exOpts,
        'Skor: A=5,B=3,C=2,D=4,E=1',
        ...exNote,
      ]
    : sk
      ? ['#' + k, 'Jabatan: ' + (bid || 'Pengadministrasi Perkantoran'), 'Teks soal ...', ...exOpts, ex, ...exNote, '---', '(soal berikutnya dengan bentuk yang sama)']
      : ['#' + k, 'Teks soal ...', ...exOpts, ex, ...exNote, '---', '(soal berikutnya dengan bentuk yang sama)'];

  return [
    'Kamu adalah penyusun soal profesional untuk seleksi CPNS Indonesia (' +
      (sk ? 'SKB' + (bid ? ' bidang ' + bid : '') : all ? 'SKD lengkap: TWK, TIU, TKP' : 'SKD subtes ' + k) +
      ') yang mengikuti kisi-kisi dan gaya soal CAT BKN terbaru.',
    '',
    'TUGAS',
    all
      ? 'Buat ' +
        pr.n +
        ' soal untuk MASING-MASING kategori TWK, TIU, dan TKP (total ' +
        pr.n * 3 +
        ' soal), berurutan TWK dulu, lalu TIU, lalu TKP. Untuk semuanya, ' +
        topik +
        '. Tingkat kesulitan: ' +
        pr.lvl +
        '. '
      : 'Buat ' +
        pr.n +
        ' soal kategori ' +
        k +
        ', ' +
        topik +
        '. Tingkat kesulitan: ' +
        pr.lvl +
        '. ',
    pr.len === 'artikel'
      ? 'Bagian Detail berupa 3-4 paragraf seperti artikel belajar: konsep inti, cara menjawab, jebakan umum, dan variasi soal lain yang mungkin muncul.'
      : 'Bagian Detail ringkas, 1-2 paragraf.',
    '',
    'ATURAN FORMAT (WAJIB, karena output dibaca program)',
    '1. Tulis sebagai TEKS BIASA di dalam satu code block. Jangan pakai bold, miring, tabel, bullet, atau penomoran soal.',
    all
      ? '2. Baris pertama output: #TWK. Setelah soal TWK terakhir tulis ---, lalu baris #TIU tepat sebelum soal TIU pertama (tanpa baris kosong), dan lakukan hal yang sama untuk #TKP.'
      : '2. Baris pertama output: #' + k,
    '3. Pisahkan setiap soal dengan satu baris berisi tepat tiga tanda strip: ---',
    '4. Urutan isi tiap soal: teks soal (boleh beberapa baris, tanpa nomor) lalu lima opsi "A. " sampai "E. " masing-masing di baris baru, lalu kunci, lalu Pembahasan: ..., ' +
      (k === 'TIU' || sk || all ? 'lalu Hitungan: ... (hanya untuk soal hitungan, boleh beberapa baris), ' : '') +
      'lalu Detail: ..., lalu Opsi A: ... sampai Opsi E: ... (penjelasan tiap opsi, satu opsi satu baris).',
    '5. Kunci jawaban: ' + kunci + '.',
    '6. Di dalam Pembahasan, Hitungan, Detail, dan Opsi X, JANGAN ada baris yang diawali pola "A. " sampai "E. ", "Jawaban:", "Skor:", "Pembahasan:", "Hitungan:", "Detail:", "Opsi A:" dan sejenisnya, atau tanda "#". Gunakan kalimat biasa. Khusus soal figural TIU, kode <svg ...>...</svg> boleh dipakai dalam satu baris lurus (hindari kode warna selain #hex).',
    '7. Semua kata kunci ditulis persis seperti di atas dan diikuti titik dua.',
    '',
    'ATURAN ISI',
    ...cs.map((c) => '- ' + (all ? c + ': ' : '') + isi[c]),
    '- Distraktor harus masuk akal dan tiap opsi salah punya sumber jebakan yang berbeda, bukan asal salah.',
    '- Posisi kunci diacak, jangan dominan satu huruf.',
    '- Bahasa baku, jelas, tidak ambigu, tanpa unsur SARA atau politik praktis.',
    '- Pastikan fakta, pasal, dan angka akurat. Bila ragu, sebutkan sumbernya di Detail.',
    '- Opsi A sampai Opsi E wajib terisi untuk semua soal.',
    '',
    'CONTOH BENTUK OUTPUT',
    ...example,
    '',
    'Sekarang buat soalnya. Keluarkan HANYA code block berisi soal, tanpa kata pengantar dan penutup.',
  ].join('\n');
}
