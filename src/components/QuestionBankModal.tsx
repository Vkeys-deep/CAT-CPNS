import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Search,
  Sigma,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Category, Question } from '../types/cat';
import { SkippedBlock } from '../utils/catParser';
import { analyzeRichText, RichContent } from './RichContent';

interface QuestionBankModalProps {
  open: boolean;
  bank: Question[];
  skipped: SkippedBlock[];
  onClose: () => void;
}

const CAT_BADGE: Record<Category, string> = {
  TWK: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  TIU: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
  TKP: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  SKB: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
};

export function QuestionBankModal({
  open,
  bank,
  skipped,
  onClose,
}: QuestionBankModalProps) {
  const [tab, setTab] = useState<'ALL' | Category | 'SKIPPED'>('ALL');
  const [query, setQuery] = useState('');
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  const counts = useMemo(() => {
    const map: Record<Category, number> = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 };
    bank.forEach((q) => {
      if (map[q.cat] !== undefined) map[q.cat] += 1;
    });
    return map;
  }, [bank]);

  const indexedItems = useMemo(() => {
    const catSeq: Record<Category, number> = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 };
    const seenSoal = new Map<string, number>();

    return bank.map((q, globalIdx) => {
      catSeq[q.cat] = (catSeq[q.cat] || 0) + 1;
      const norm = q.soal.trim().toLowerCase();
      const dupCount = (seenSoal.get(norm) || 0) + 1;
      seenSoal.set(norm, dupCount);

      const allText = `${q.soal}\n${Object.values(q.opt).join('\n')}`;
      const info = analyzeRichText(q.soal);
      const allInfo = analyzeRichText(allText);

      const warnings: string[] = [];
      if (Object.keys(q.opt).length < 5) {
        warnings.push(`Opsi hanya ${Object.keys(q.opt).length}`);
      }
      if (q.cat === 'TKP' && !q.skor) {
        warnings.push('Tanpa baris Skor:');
      }
      if (!q.pembahasan) {
        warnings.push('Tanpa pembahasan');
      }
      if (dupCount > 1) {
        warnings.push('Duplikat');
      }

      return {
        q,
        globalNo: globalIdx + 1,
        catNo: catSeq[q.cat],
        preview: info.preview,
        hasSvg: allInfo.hasSvg,
        hasMath: allInfo.hasMath,
        warnings,
      };
    });
  }, [bank]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return indexedItems.filter((item) => {
      if (tab !== 'ALL' && tab !== 'SKIPPED' && item.q.cat !== tab) return false;
      if (!needle) return true;
      return (
        item.preview.toLowerCase().includes(needle) ||
        item.q.soal.toLowerCase().includes(needle) ||
        (item.q.instansi || '').toLowerCase().includes(needle) ||
        (item.q.src || '').toLowerCase().includes(needle) ||
        String(item.catNo) === needle ||
        String(item.globalNo) === needle
      );
    });
  }, [indexedItems, query, tab]);

  if (!open) return null;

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
        aria-labelledby="bank-inspector-title"
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <h2
              id="bank-inspector-title"
              className="font-display text-lg font-bold text-[#0F1E36] dark:text-white"
            >
              Daftar Bank Soal ({bank.length} soal)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              TWK <strong className="text-[#0F1E36] dark:text-slate-200">{counts.TWK}</strong>
              {' · '}TIU <strong className="text-[#0F1E36] dark:text-slate-200">{counts.TIU}</strong>
              {' · '}TKP <strong className="text-[#0F1E36] dark:text-slate-200">{counts.TKP}</strong>
              {' · '}SKB <strong className="text-[#0F1E36] dark:text-slate-200">{counts.SKB}</strong>
              {skipped.length > 0 && (
                <>
                  {' · '}
                  <span className="font-semibold text-amber-700 dark:text-amber-300">
                    {skipped.length} blok gagal dibaca
                  </span>
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup daftar bank soal"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {(
              [
                ['ALL', `Semua (${bank.length})`],
                ['TWK', `TWK (${counts.TWK})`],
                ['TIU', `TIU (${counts.TIU})`],
                ['TKP', `TKP (${counts.TKP})`],
                ['SKB', `SKB (${counts.SKB})`],
                ...(skipped.length > 0 ? ([['SKIPPED', `Terlewat (${skipped.length})`]] as const) : []),
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTab(key);
                  setExpandedIdx(null);
                }}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  tab === key
                    ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-slate-700 dark:text-white'
                    : key === 'SKIPPED'
                      ? 'text-amber-700 hover:text-amber-900 dark:text-amber-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab !== 'SKIPPED' && (
            <div className="relative sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari teks atau nomor..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-[#0F1E36] focus:border-[#1D63ED] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {tab === 'SKIPPED' ? (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Blok di bawah ini ditemukan saat sinkronisasi tetapi gagal dibaca sebagai soal valid. Periksa pemisah <code className="font-mono">---</code>, opsi <code className="font-mono">A.–E.</code>, dan baris <code className="font-mono">Jawaban:</code> / <code className="font-mono">Skor:</code> di Google Doc.
              </p>
              {skipped.map((s, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs dark:border-amber-900 dark:bg-amber-950/40"
                >
                  <div className="flex flex-wrap items-center gap-2 font-semibold text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>Blok #{s.blockNo}</span>
                    <span>·</span>
                    <span>{s.cat}</span>
                    <span>·</span>
                    <span>{s.reason}</span>
                  </div>
                  <p className="mt-1.5 text-slate-700 dark:text-slate-300">
                    {s.preview}
                  </p>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Tidak ada soal pada filter ini.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/90 dark:divide-slate-800 dark:border-slate-800">
              {filtered.map((item) => {
                const isOpen = expandedIdx === item.globalNo;
                return (
                  <div key={item.globalNo} className="bg-white dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedIdx(isOpen ? null : item.globalNo)
                      }
                      className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                    >
                      <div className="flex w-16 shrink-0 flex-col items-start gap-1">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums ${CAT_BADGE[item.q.cat]}`}
                        >
                          {item.q.cat} #{item.catNo}
                        </span>
                        <span className="text-[10px] font-medium tabular-nums text-slate-400">
                          Total #{item.globalNo}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs leading-relaxed text-[#0F1E36] sm:text-sm dark:text-slate-200">
                          {item.preview || '(Kosong)'}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="font-semibold text-slate-500 dark:text-slate-400">
                            {item.q.skor
                              ? 'TKP (skor 1–5)'
                              : `Kunci: ${item.q.jawab || '-'}`}
                          </span>
                          <span className="text-slate-300 dark:text-slate-600">·</span>
                          <span className="text-slate-500 dark:text-slate-400">
                            {Object.keys(item.q.opt).length} opsi
                          </span>
                          {item.q.instansi && (
                            <>
                              <span className="text-slate-300 dark:text-slate-600">·</span>
                              <span className="text-indigo-600 dark:text-indigo-300">
                                {item.q.instansi}
                              </span>
                            </>
                          )}
                          {item.hasSvg && (
                            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              <ImageIcon className="h-3 w-3" />
                              SVG
                            </span>
                          )}
                          {item.hasMath && (
                            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              <Sigma className="h-3 w-3" />
                              Rumus
                            </span>
                          )}
                          {item.warnings.map((w) => (
                            <span
                              key={w}
                              className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                            >
                              <AlertTriangle className="h-3 w-3" />
                              {w}
                            </span>
                          ))}
                        </div>
                      </div>

                      <span className="mt-1 shrink-0 text-slate-400">
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-4 text-xs sm:text-sm dark:border-slate-800 dark:bg-slate-800/30">
                        <div className="whitespace-pre-line font-medium leading-relaxed text-[#0F1E36] dark:text-slate-100">
                          <RichContent text={item.q.soal} />
                        </div>
                        <div className="mt-3 space-y-1.5">
                          {Object.keys(item.q.opt).map((k) => {
                            const isKey = !item.q.skor && item.q.jawab === k;
                            return (
                              <div
                                key={k}
                                className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs ${
                                  isKey
                                    ? 'border-emerald-300 bg-emerald-50/70 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                                    : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                                }`}
                              >
                                <span className="font-bold">{k}.</span>
                                <span className="flex-1">
                                  <RichContent text={item.q.opt[k]} compact />
                                </span>
                                {item.q.skor && (
                                  <span className="font-mono text-[11px] font-bold text-slate-500 dark:text-slate-400">
                                    skor {item.q.skor[k] ?? 0}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        {item.q.pembahasan && (
                          <div className="mt-3 border-t border-slate-200/80 pt-2.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300">
                            <span className="font-bold text-[#0F1E36] dark:text-white">
                              Pembahasan:{' '}
                            </span>
                            <RichContent text={item.q.pembahasan} compact />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
