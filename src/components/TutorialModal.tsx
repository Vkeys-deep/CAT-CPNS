import { Check, Copy, Play, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ExamMode, PromptSettings } from '../types/cat';
import { buildPromptText, FORMAT_EXAMPLE, VIDEO_URL } from '../utils/catParser';

interface TutorialModalProps {
  open: boolean;
  initialTab?: 'cara' | 'format' | 'prompt';
  onClose: () => void;
}

const KEYWORDS = [
  ['#TWK #TIU #TKP #SKB', 'Penanda kategori. Berlaku sampai penanda berikutnya. Judul tab Doc dengan nama yang sama juga dikenali.'],
  ['Jabatan: / Formasi:', 'Opsional untuk #SKB agar dropdown pilih jabatan/formasi di web otomatis mengelompokkan soalnya.'],
  ['---', 'Pemisah antar soal, ditulis sendirian di satu baris.'],
  ['Teks soal', 'Baris sebelum "A.". Boleh beberapa baris, tanpa nomor.'],
  ['A. sampai E.', 'Lima opsi, tiap opsi diawali huruf, titik, dan spasi.'],
  ['Jawaban: C', 'Kunci untuk TWK, TIU, dan SKB.'],
  ['Skor: A=5,B=3,C=2,D=4,E=1', 'Kunci TKP (nilai 1–5 per opsi). Bisa juga dipakai untuk bobot khusus di soal lain.'],
  ['Pembahasan: / Hitungan: / Detail:', 'Penjelasan. Boleh beberapa baris. Hitungan untuk soal TIU numerik.'],
  ['Opsi A: sampai Opsi E:', 'Penjelasan tiap opsi (jebakan dan alasan skor).'],
  ['<svg>...</svg>', 'Untuk soal figural TIU bergambar. Tulis satu baris lurus (kutip lurus ") di teks soal atau tiap opsi A–E.'],
  ['$...$ / simbol Unicode', 'Rumus matematika (mis. \\frac{7}{8}, \\times, \\pi, x^2) otomatis dirender rapi di web.'],
];

export function TutorialModal({
  open,
  initialTab = 'cara',
  onClose,
}: TutorialModalProps) {
  const [tab, setTab] = useState<'cara' | 'format' | 'prompt'>(initialTab);
  const [copiedId, setCopiedId] = useState<string>('');
  const [videoNotice, setVideoNotice] = useState(false);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  const [promptCfg, setPromptCfg] = useState<PromptSettings>({
    k: 'SKD',
    n: 10,
    topik: '',
    lvl: 'HOTS penuh dengan jebakan pada opsi',
    len: 'artikel',
    bid: '',
  });

  if (!open) return null;

  const copyText = (text: string, id: string) => {
    const done = () => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 1600);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, () => done());
    } else {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        done();
      } catch {
        // Ignore fallback copy failure
      }
      area.remove();
    }
  };

  const generatedPrompt = buildPromptText(promptCfg);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tutorial-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <h2
            id="tutorial-title"
            className="font-display text-lg font-bold text-[#0F1E36] dark:text-white"
          >
            Panduan &amp; Generator Prompt Soal
          </h2>
          <button
            type="button"
            aria-label="Tutup tutorial"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Segmented Tabs */}
        <div className="mt-4 flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {(
            [
              ['cara', 'Cara Memasukkan Soal'],
              ['format', 'Aturan Format'],
              ['prompt', 'Prompt AI'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === key
                  ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab 1 */}
        {tab === 'cara' && (
          <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <li>
              <strong className="text-[#0F1E36] dark:text-white">Buat Google Doc bank soal.</strong>{' '}
              Boleh satu Doc dengan tab bernama <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">#TWK</code>,{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">#TIU</code>,{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">#TKP</code> (atau{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">#SKB</code>), atau beberapa Doc terpisah.
            </li>
            <li>
              <strong className="text-[#0F1E36] dark:text-white">Isi soal sesuai aturan format.</strong>{' '}
              Tempel dengan Ctrl+Shift+V, lalu matikan Tools &gt; Preferences &gt; &quot;Automatically detect lists&quot; supaya &quot;A.&quot; tidak diubah menjadi daftar otomatis.
            </li>
            <li>
              <strong className="text-[#0F1E36] dark:text-white">Pasang Apps Script (sekali saja).</strong>{' '}
              Buat Spreadsheet &gt; Extensions &gt; Apps Script, tempel isi <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">Code.gs</code>, ganti{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">API_KEY</code>, lalu Deploy &gt; New deployment &gt; Web app (Execute as: Me, Who has access: Anyone).
            </li>
            <li>
              <strong className="text-[#0F1E36] dark:text-white">Bagikan Doc</strong>{' '}
              ke akun yang men-deploy script, atau ubah akses menjadi siapa saja yang memiliki link.
            </li>
            <li>
              <strong className="text-[#0F1E36] dark:text-white">Hubungkan di web:</strong>{' '}
              buka Pengaturan, isi API Key, klik Tambah Doc (tempel link), lalu klik Muat Bank Soal.
            </li>
            <li>
              <strong className="text-[#0F1E36] dark:text-white">Mulai Simulasi:</strong>{' '}
              pilih SKD atau SKB di halaman utama, atur susunan soal, mode validasi, dan durasi, lalu mulai tes.
            </li>
            <li>
              <strong className="text-[#0F1E36] dark:text-white">Mode cepat tanpa Apps Script:</strong>{' '}
              tempel teks soal langsung di Pengaturan &gt; Tempel teks soal langsung.
            </li>
          </ol>
        )}

        {/* Tab 2 */}
        {tab === 'format' && (
          <div className="mt-5 space-y-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs sm:text-sm">
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {KEYWORDS.map(([token, desc]) => (
                    <tr key={token}>
                      <td className="w-48 bg-slate-50/70 px-3.5 py-2.5 font-mono text-xs font-semibold text-[#1D63ED] dark:bg-slate-800/40 dark:text-blue-400">
                        {token}
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                        {desc}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Bobot bawaan: TWK, TIU, dan SKB benar bernilai 5 (salah/kosong 0). TKP bernilai 1–5 per opsi. Jangan awali baris penjelasan dengan pola &quot;A. &quot;, &quot;Jawaban:&quot;, dan sejenisnya.
            </p>

            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F1E36] dark:text-white">
                  Contoh Dua Soal
                </h3>
                <button
                  type="button"
                  onClick={() => copyText(FORMAT_EXAMPLE, 'fmt')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#1D63ED] hover:text-[#1D63ED] dark:border-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  {copiedId === 'fmt' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Salin Contoh
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-2 max-h-60 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                {FORMAT_EXAMPLE}
              </pre>
            </div>
          </div>
        )}

        {/* Tab 3 */}
        {tab === 'prompt' && (
          <div className="mt-5 space-y-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Atur parameter soal di bawah, salin prompt, lalu tempel hasilnya ke Google Doc atau menu Pengaturan &gt; Tempel teks soal langsung.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Kategori
                </label>
                <select
                  value={promptCfg.k}
                  onChange={(e) =>
                    setPromptCfg((p) => ({ ...p, k: e.target.value as ExamMode }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="SKD">SKD (TWK + TIU + TKP)</option>
                  <option value="TWK">TWK</option>
                  <option value="TIU">TIU</option>
                  <option value="TKP">TKP</option>
                  <option value="SKB">SKB</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {promptCfg.k === 'SKD' ? 'Soal per kategori' : 'Jumlah soal'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={promptCfg.n}
                  onChange={(e) =>
                    setPromptCfg((p) => ({ ...p, n: Number(e.target.value) || 10 }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm tabular-nums text-[#0F1E36] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Topik atau subtes (opsional)
              </label>
              <input
                type="text"
                value={promptCfg.topik}
                placeholder="Kosongkan = AI memilih topik beragam sendiri"
                onChange={(e) =>
                  setPromptCfg((p) => ({ ...p, topik: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              {promptCfg.k === 'SKD' && (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Total soal yang dibuat: {promptCfg.n * 3}. Jika hasil terpotong, kurangi jumlah atau buat per kategori.
                </p>
              )}
            </div>

            {promptCfg.k === 'SKB' && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Nama jabatan / formasi
                </label>
                <input
                  type="text"
                  value={promptCfg.bid}
                  placeholder="Contoh: Pengadministrasi Perkantoran / Analis Kebijakan"
                  onChange={(e) =>
                    setPromptCfg((p) => ({ ...p, bid: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Tingkat kesulitan
                </label>
                <select
                  value={promptCfg.lvl}
                  onChange={(e) =>
                    setPromptCfg((p) => ({ ...p, lvl: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="HOTS penuh dengan jebakan pada opsi">
                    HOTS penuh dengan jebakan pada opsi
                  </option>
                  <option value="sedang">Sedang</option>
                  <option value="campuran mudah sampai sulit">
                    Campuran mudah sampai sulit
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Panjang penjelasan
                </label>
                <select
                  value={promptCfg.len}
                  onChange={(e) =>
                    setPromptCfg((p) => ({
                      ...p,
                      len: e.target.value as 'artikel' | 'ringkas',
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0F1E36] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="artikel">Panjang seperti artikel</option>
                  <option value="ringkas">Ringkas</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F1E36] dark:text-white">
                  Prompt Siap Salin
                </h3>
                <button
                  type="button"
                  onClick={() => copyText(generatedPrompt, 'prompt')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D63ED] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  {copiedId === 'prompt' ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Salin Prompt
                    </>
                  )}
                </button>
              </div>
              <textarea
                readOnly
                value={generatedPrompt}
                className="mt-2 min-h-[240px] w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
              />
            </div>
          </div>
        )}

        {/* Footer Video Link */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              if (VIDEO_URL) {
                window.open(VIDEO_URL, '_blank', 'noopener');
              } else {
                setVideoNotice(true);
              }
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#1D63ED] hover:text-[#1D63ED] dark:border-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            Tonton Video Tutorial
          </button>

          {videoNotice && (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Link video belum diisi pada konstanta <code className="font-mono">VIDEO_URL</code>.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
