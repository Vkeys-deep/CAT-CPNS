import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Download,
  RotateCcw,
  Share2,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { CatConfig, ExamState, ReviewFilter } from '../types/cat';
import { formatMMSS, getMaxPoints, getPoints } from '../utils/catParser';
import {
  buildResultShareText,
  generateResultCardBlob,
} from '../utils/shareResultImage';
import { CreatorCredit } from './CreatorCredit';
import { QuestionExplanation } from './ExamView';
import { RichContent } from './RichContent';

interface ResultViewProps {
  exam: ExamState;
  cfg: CatConfig;
  onBackHome: () => void;
  onRetry: () => void;
}

const BADGE_LULUS = './assets/aistudio/Lencana_Lulus_Passing_Grade_34e6c720.png';
const BADGE_TARGET = './assets/aistudio/Lencana_Target_Skor_Tercapai_80f4b077.png';
const STAMP_TRYOUT = './assets/aistudio/Stempel_TRYOUT_49008da0.png';

export function ResultView({ exam, cfg, onBackHome, onRetry }: ResultViewProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [shareMsg, setShareMsg] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const R = exam.R || {};
  const skor = exam.skor ?? 0;
  const maks = exam.maks ?? 0;
  const lulus = Boolean(exam.lulus);
  const hasPassingGrade = Object.keys(R).some(
    (cat) => (cfg.pg[cat as keyof typeof cfg.pg] || 0) > 0,
  );
  const showLulusBadge = hasPassingGrade && lulus;
  const showTargetBadge = cfg.target > 0 && skor >= cfg.target;
  const usedSeconds = cfg.durs[cfg.mode] * 60 - Math.max(exam.t, 0);

  const filteredQuestions = exam.qs
    .map((q, idx) => ({ q, idx, ans: exam.ans[idx] }))
    .filter((item) => {
      if (filter === 'all') return true;
      if (filter === 'empty') return !item.ans;
      return Boolean(item.ans && getPoints(item.q, item.ans) < getMaxPoints(item.q));
    });

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadImage = async () => {
    setIsExporting(true);
    setShareMsg('');
    try {
      const blob = await generateResultCardBlob(exam, cfg);
      downloadBlob(blob, `hasil-cat-cpns-${cfg.mode.toLowerCase()}.png`);
      setShareMsg('Gambar hasil (.png) berhasil diunduh.');
    } catch {
      setShareMsg('Gagal membuat gambar hasil.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareResult = async () => {
    setIsExporting(true);
    setShareMsg('');
    try {
      const blob = await generateResultCardBlob(exam, cfg);
      const file = new File([blob], `hasil-cat-cpns-${cfg.mode.toLowerCase()}.png`, {
        type: 'image/png',
      });
      const text = buildResultShareText(exam, cfg);

      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: `Hasil Simulasi CAT CPNS (${cfg.mode})`,
          text,
          files: [file],
        });
        setShareMsg('Berhasil dibagikan.');
      } else {
        downloadBlob(blob, `hasil-cat-cpns-${cfg.mode.toLowerCase()}.png`);
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text).catch(() => {});
        }
        setShareMsg('Gambar hasil diunduh & ringkasan teks disalin ke clipboard.');
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setShareMsg('');
      } else {
        setShareMsg('Gagal membagikan hasil.');
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F9FC] pb-16 dark:bg-[#0B1120]">
      {/* Result Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0B1120]/95">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div>
            <h1 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
              Hasil Simulasi CAT {cfg.mode}
            </h1>
            <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Durasi pengerjaan {formatMMSS(usedSeconds)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isExporting}
              onClick={handleDownloadImage}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#1D63ED] hover:text-[#1D63ED] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Unduh PNG</span>
            </button>
            <button
              type="button"
              disabled={isExporting}
              onClick={handleShareResult}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#1D63ED] hover:text-[#1D63ED] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Bagikan</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Beranda</span>
            </button>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1D63ED] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Ulangi Tes</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6">
        {shareMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
            <Check className="h-4 w-4 shrink-0" />
            <span>{shareMsg}</span>
          </div>
        )}

        {/* Hero Score Summary */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#14377D] via-[#1D54C4] to-[#2371E8] p-6 text-white shadow-sm sm:p-8 lg:p-9">
          {/* Subtle decorative stamp watermark on small/tablet screens */}
          <img
            src={STAMP_TRYOUT}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-4 h-16 w-16 -rotate-12 select-none object-contain opacity-[0.16] lg:hidden"
          />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold tracking-wider text-blue-100/90 uppercase">
                Skor Akhir Simulasi
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-3">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-5xl font-extrabold tabular-nums sm:text-6xl">
                    {skor}
                  </span>
                  <span className="text-lg font-medium text-blue-100 tabular-nums">
                    / {maks}
                  </span>
                </div>

                {(showLulusBadge || showTargetBadge) && (
                  <div className="flex items-center gap-2.5">
                    {showLulusBadge && (
                      <img
                        src={BADGE_LULUS}
                        alt="Lulus Passing Grade"
                        title="Lulus Passing Grade"
                        className="h-14 w-14 shrink-0 object-contain drop-shadow-[0_6px_14px_rgba(8,26,68,0.35)] transition-transform duration-200 hover:scale-105 sm:h-16 sm:w-16"
                      />
                    )}
                    {showTargetBadge && (
                      <img
                        src={BADGE_TARGET}
                        alt="Target Skor Tercapai"
                        title="Target Skor Tercapai"
                        className="h-14 w-14 shrink-0 object-contain drop-shadow-[0_6px_14px_rgba(8,26,68,0.35)] transition-transform duration-200 hover:scale-105 sm:h-16 sm:w-16"
                      />
                    )}
                  </div>
                )}
              </div>

              {cfg.target > 0 && (
                <p className="mt-2.5 text-sm text-blue-100 tabular-nums">
                  Target skor {cfg.target}:{' '}
                  {skor >= cfg.target
                    ? 'Tercapai'
                    : `Kurang ${cfg.target - skor} poin`}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3.5 py-2 text-sm font-bold backdrop-blur-xs">
                  {!hasPassingGrade ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-blue-200" />
                      <span>Selesai · Sistem Peringkat</span>
                    </>
                  ) : lulus ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                      <span>Lulus Passing Grade</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-rose-300" />
                      <span>Belum Lulus Passing Grade</span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  disabled={isExporting}
                  onClick={handleShareResult}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-[#14377D] transition-colors hover:bg-blue-50 disabled:opacity-70 cursor-pointer"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Bagikan Kartu Hasil</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-5 lg:shrink-0">
              {/* Balanced decorative stamp between score and breakdown tiles on desktop */}
              <img
                src={STAMP_TRYOUT}
                alt=""
                aria-hidden="true"
                className="pointer-events-none hidden h-[92px] w-[92px] shrink-0 -rotate-12 select-none object-contain opacity-[0.22] lg:block"
              />

              <div className="grid w-full grid-cols-2 gap-3 sm:w-auto sm:grid-cols-3">
                {Object.entries(R).map(([cat, r]) => (
                  <div
                    key={cat}
                    className="min-w-[100px] rounded-xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-xs"
                  >
                    <p className="text-xs font-semibold text-blue-100">{cat}</p>
                    <p className="mt-1 font-display text-2xl font-bold tabular-nums">
                      {r.s}
                    </p>
                    <p className="text-xs text-blue-100/80 tabular-nums">
                      dari {r.m}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="relative mt-6 flex justify-end border-t border-white/15 pt-3.5">
            <CreatorCredit variant="onBlue" />
          </div>
        </section>

        {/* Subtest Breakdown Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
            Rincian per Kategori
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:text-slate-400">
                <tr>
                  <th className="py-3 pr-4">Kategori</th>
                  <th className="py-3 pr-4">Capaian Skor</th>
                  <th className="py-3 pr-4">Passing Grade</th>
                  <th className="py-3 pr-4">Skor Penuh</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {Object.entries(R).map(([cat, r]) => {
                  const pg = cfg.pg[cat as keyof typeof cfg.pg] || 0;
                  const passed = r.s >= pg;
                  const pct = r.m > 0 ? Math.round((r.s / r.m) * 100) : 0;

                  return (
                    <tr key={cat}>
                      <td className="py-3.5 pr-4 font-display font-bold text-[#0F1E36] dark:text-white">
                        {cat}
                      </td>
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <span className="font-semibold tabular-nums text-[#0F1E36] dark:text-white">
                            {r.s} / {r.m}
                          </span>
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full bg-[#1D63ED]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 tabular-nums text-slate-600 dark:text-slate-300">
                        {pg || '-'}
                      </td>
                      <td className="py-3.5 pr-4 tabular-nums text-slate-600 dark:text-slate-300">
                        {r.b} / {r.n} soal
                      </td>
                      <td className="py-3.5">
                        {pg === 0 ? (
                          <span className="inline-flex items-center text-xs font-semibold text-blue-700 dark:text-blue-400">
                            Tanpa PG
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                              passed
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {passed ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Lolos
                              </>
                            ) : (
                              <>
                                <XCircle className="h-3.5 w-3.5" />
                                Kurang {pg - r.s}
                              </>
                            )}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Review Questions */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <h2 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
              Pembahasan Soal
            </h2>
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {(
                [
                  ['all', 'Semua'],
                  ['wrong', 'Belum Penuh'],
                  ['empty', 'Kosong'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setFilter(val)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    filter === val
                      ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {filteredQuestions.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Tidak ada soal pada filter ini.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredQuestions.map(({ q, idx, ans }) => (
                <div key={idx} className="py-6">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span className="text-[#1D63ED] dark:text-blue-400">{q.cat}</span>
                    <span aria-hidden="true">·</span>
                    <span>Soal {idx + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span>Jawabanmu: {ans || '-'}</span>
                  </div>

                  <div className="mt-2 whitespace-pre-line text-base leading-relaxed font-medium text-[#0F1E36] dark:text-slate-100">
                    <RichContent text={q.soal} />
                  </div>

                  <div className="mt-4 space-y-2">
                    {Object.keys(q.opt).map((k) => {
                      const isAnswer = ans === k;
                      const isKey = k === q.jawab;
                      let rowStyle =
                        'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900';
                      let badgeStyle =
                        'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

                      if (isKey && !q.skor) {
                        rowStyle =
                          'border-emerald-500 bg-emerald-50/70 dark:border-emerald-600 dark:bg-emerald-950/30';
                        badgeStyle = 'bg-emerald-600 text-white';
                      } else if (isAnswer && !q.skor) {
                        rowStyle =
                          'border-rose-500 bg-rose-50/70 dark:border-rose-600 dark:bg-rose-950/30';
                        badgeStyle = 'bg-rose-600 text-white';
                      } else if (isAnswer && q.skor) {
                        rowStyle =
                          'border-[#1D63ED] bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/30';
                        badgeStyle = 'bg-[#1D63ED] text-white';
                      }

                      return (
                        <div
                          key={k}
                          className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${rowStyle}`}
                        >
                          <span
                            className={`grid h-7 w-7 shrink-0 place-items-center rounded-md text-xs font-bold ${badgeStyle}`}
                          >
                            {k}
                          </span>
                          <span className="flex-1 text-slate-700 dark:text-slate-200">
                            <RichContent text={q.opt[k]} compact />
                          </span>
                          {q.skor && (
                            <span className="font-mono text-xs font-bold tabular-nums text-slate-500 dark:text-slate-400">
                              +{q.skor[k] ?? 0}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <QuestionExplanation q={q} answer={ans} />
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
