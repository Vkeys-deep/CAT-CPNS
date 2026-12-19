import {
  BookOpen,
  Check,
  Download,
  FileText,
  Moon,
  Plus,
  RefreshCw,
  Sun,
  Trash2,
  Wifi,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { CatConfig, ThemePreference } from '../types/cat';
import { DEFAULT_API } from '../utils/catParser';

interface SettingsModalProps {
  open: boolean;
  cfg: CatConfig;
  bankCount: number;
  syncMsg: string;
  isSyncing: boolean;
  theme: ThemePreference;
  onToggleTheme: (next: ThemePreference) => void;
  onChangeCfg: (updater: (prev: CatConfig) => CatConfig) => void;
  onSyncBank: () => void;
  onLoadDemo: () => void;
  onLoadBundledPack: (pack: 'skd' | 'skb') => void;
  onOpenTutorial: () => void;
  onClose: () => void;
}

export function SettingsModal({
  open,
  cfg,
  bankCount,
  syncMsg,
  isSyncing,
  theme,
  onToggleTheme,
  onChangeCfg,
  onSyncBank,
  onLoadDemo,
  onLoadBundledPack,
  onOpenTutorial,
  onClose,
}: SettingsModalProps) {
  const [pingMsg, setPingMsg] = useState('');
  const [pingOk, setPingOk] = useState<boolean | null>(null);
  const [isPinging, setIsPinging] = useState(false);

  if (!open) return null;

  const activeApi = (cfg.api || DEFAULT_API).trim();
  const activeKey = (cfg.key || '').trim();

  const handlePing = async () => {
    if (!activeApi) {
      setPingOk(false);
      setPingMsg('URL Web App Apps Script belum diisi.');
      return;
    }
    setIsPinging(true);
    setPingOk(null);
    setPingMsg('Menguji koneksi ke Apps Script...');
    try {
      const res = await fetch(
        `${activeApi}?action=ping&key=${encodeURIComponent(activeKey)}`,
      ).then((r) => r.json());

      if (res.v) {
        if (res.keyOk) {
          setPingOk(true);
          setPingMsg(`Terhubung. Script versi ${res.v}, API key cocok.`);
        } else {
          setPingOk(false);
          setPingMsg(
            `Script terhubung (versi ${res.v}), tetapi API key TIDAK sama dengan API_KEY di Code.gs.`,
          );
        }
      } else {
        setPingOk(false);
        setPingMsg(
          `Script menjawab: ${res.error || 'respons tak dikenal'}. Pastikan sudah Deploy ulang Code.gs versi terbaru.`,
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Galat jaringan';
      setPingOk(false);
      setPingMsg(
        `Tidak bisa terhubung (${msg}). Cek URL dan pastikan akses Web App = Anyone.`,
      );
    } finally {
      setIsPinging(false);
    }
  };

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
        aria-labelledby="settings-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2
              id="settings-title"
              className="font-display text-lg font-bold text-[#0F1E36] dark:text-white"
            >
              Koneksi &amp; Bank Soal
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Bank aktif saat ini: <strong className="tabular-nums">{bankCount} soal</strong>
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup pengaturan"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-6">
          {/* Theme Switcher */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
            <div>
              <p className="text-sm font-semibold text-[#0F1E36] dark:text-white">
                Tema Tampilan
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sesuaikan kenyamanan membaca soal
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-white p-1 border border-slate-200 dark:border-slate-700 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => onToggleTheme('light')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'bg-[#1D63ED] text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                Terang
              </button>
              <button
                type="button"
                onClick={() => onToggleTheme('dark')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-[#1D63ED] text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                Gelap
              </button>
            </div>
          </div>

          {/* Apps Script Config */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                URL Web App Apps Script (API_URL)
              </label>
              <input
                type="url"
                value={cfg.api || DEFAULT_API}
                placeholder="https://script.google.com/macros/s/.../exec"
                onChange={(e) =>
                  onChangeCfg((prev) => ({ ...prev, api: e.target.value.trim() }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F1E36] focus:border-[#1D63ED] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                API Key (API_KEY di Code.gs)
              </label>
              <input
                type="password"
                value={cfg.key}
                placeholder="Masukkan API Key..."
                onChange={(e) =>
                  onChangeCfg((prev) => ({ ...prev, key: e.target.value.trim() }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F1E36] focus:border-[#1D63ED] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-950"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isPinging}
                onClick={handlePing}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#1D63ED] hover:text-[#1D63ED] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
              >
                <Wifi className="h-3.5 w-3.5" />
                <span>{isPinging ? 'Menguji...' : 'Tes Koneksi'}</span>
              </button>

              {cfg.api && cfg.api !== DEFAULT_API && (
                <button
                  type="button"
                  onClick={() => onChangeCfg((prev) => ({ ...prev, api: '' }))}
                  className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
                >
                  Kembalikan URL Bawaan
                </button>
              )}
            </div>

            {pingMsg && (
              <p
                className={`text-xs font-medium ${
                  pingOk === true
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : pingOk === false
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {pingMsg}
              </p>
            )}
          </div>

          {/* Multi Google Doc Links */}
          <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-[#0F1E36] dark:text-white">
                Link Google Doc (Multi Bank Soal)
              </h3>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTutorial();
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D63ED] hover:underline dark:text-blue-400 cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Panduan Format
              </button>
            </div>

            <div className="mt-3 space-y-2">
              {cfg.docs.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 px-4 py-3 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  Belum ada Google Doc. Klik &quot;Tambah Doc&quot; lalu tempel link berbagi Google Doc bank soalmu.
                </p>
              ) : (
                cfg.docs.map((doc, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={doc.label}
                      placeholder="Nama"
                      onChange={(e) =>
                        onChangeCfg((prev) => {
                          const docs = [...prev.docs];
                          docs[idx] = { ...docs[idx], label: e.target.value };
                          return { ...prev, docs };
                        })
                      }
                      className="w-28 shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-[#0F1E36] focus:border-[#1D63ED] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <input
                      type="text"
                      value={doc.url}
                      placeholder="Link atau ID Google Doc"
                      onChange={(e) =>
                        onChangeCfg((prev) => {
                          const docs = [...prev.docs];
                          docs[idx] = { ...docs[idx], url: e.target.value };
                          return { ...prev, docs };
                        })
                      }
                      className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-[#0F1E36] focus:border-[#1D63ED] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <button
                      type="button"
                      aria-label="Hapus Doc"
                      onClick={() =>
                        onChangeCfg((prev) => ({
                          ...prev,
                          docs: prev.docs.filter((_, i) => i !== idx),
                        }))
                      }
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:text-slate-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onChangeCfg((prev) => ({
                    ...prev,
                    docs: [
                      ...prev.docs,
                      { label: `Doc ${prev.docs.length + 1}`, url: '' },
                    ],
                  }))
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#1D63ED] hover:text-[#1D63ED] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Doc
              </button>

              <button
                type="button"
                disabled={isSyncing}
                onClick={onSyncBank}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1D63ED] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Memuat...' : 'Muat Bank Soal'}</span>
              </button>

              <button
                type="button"
                onClick={onLoadDemo}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                Pakai Soal Contoh
              </button>
            </div>

            {syncMsg && (
              <p
                className={`mt-2 text-xs font-medium ${
                  syncMsg.startsWith('Gagal')
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {syncMsg}
              </p>
            )}
          </div>

          {/* Bundled Ready-to-Use Doc Packs */}
          <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
            <h3 className="font-display text-sm font-bold text-[#0F1E36] dark:text-white">
              Unduh Dokumen Bank Soal Siap Gabung ke Google Doc
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              File <strong className="font-semibold">.docx</strong> bisa langsung diunggah ke Google Drive lalu dibuka sebagai Google Docs. File <strong className="font-semibold">.txt</strong> cocok ditempel lewat <code className="font-mono">Ctrl+Shift+V</code> ke tab <code className="font-mono">#TWK / #TIU / #TKP / #SKB</code>.
            </p>

            <div className="mt-3 space-y-2.5">
              <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex items-start gap-2.5">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#1D63ED] dark:text-blue-400" />
                  <div>
                    <p className="text-xs font-bold text-[#0F1E36] dark:text-white">
                      SKD Standar Terbaru (15 Soal Baru)
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      5 TWK · 5 TIU (termasuk Induktif &amp; Matriks) · 5 TKP
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isSyncing}
                    onClick={() => onLoadBundledPack('skd')}
                    className="rounded-lg bg-[#1D63ED] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                  >
                    Gabung ke Web
                  </button>
                  <a
                    href="./bank-soal/SKD_Standar_Terbaru.docx"
                    download
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-[#1D63ED] hover:text-[#1D63ED] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Download className="h-3 w-3" />
                    .docx
                  </a>
                  <a
                    href="./bank-soal/SKD_Standar_Terbaru.txt"
                    download
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-[#1D63ED] hover:text-[#1D63ED] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Download className="h-3 w-3" />
                    .txt
                  </a>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex items-start gap-2.5">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <p className="text-xs font-bold text-[#0F1E36] dark:text-white">
                      SKB Pengadministrasi Negara (12 Soal)
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Tata naskah · Kearsipan &amp; SRIKANDI · Excel/BCC · ASN · BMN · 5R
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isSyncing}
                    onClick={() => onLoadBundledPack('skb')}
                    className="rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
                  >
                    Gabung ke Web
                  </button>
                  <a
                    href="./bank-soal/SKB_Pengadministrasi_Negara.docx"
                    download
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Download className="h-3 w-3" />
                    .docx
                  </a>
                  <a
                    href="./bank-soal/SKB_Pengadministrasi_Negara.txt"
                    download
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Download className="h-3 w-3" />
                    .txt
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Direct Paste */}
          <details className="border-t border-slate-100 pt-4 dark:border-slate-800">
            <summary className="cursor-pointer text-sm font-semibold text-[#0F1E36] dark:text-white">
              Tempel teks soal langsung (tanpa Google Doc)
            </summary>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Tempel soal berformat #TWK/#TIU/#TKP/#SKB di sini lalu klik &quot;Muat Bank Soal&quot;.
            </p>
            <textarea
              value={cfg.paste}
              placeholder={'#TWK\nSoal...\nA. ...\nJawaban: A'}
              onChange={(e) =>
                onChangeCfg((prev) => ({ ...prev, paste: e.target.value }))
              }
              className="mt-2 min-h-[120px] w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-[#0F1E36] focus:border-[#1D63ED] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </details>
        </div>
      </div>
    </div>
  );
}
