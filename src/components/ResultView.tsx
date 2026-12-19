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
  const entries = Object.entries(R);
  const skor = exam.skor ?? 0;
  const maks = exam.maks ?? 0;
  const lulus = Boolean(exam.lulus);
  const hasPassingGrade = entries.some(
    ([cat]) => (cfg.pg[cat as keyof typeof cfg.pg] || 0) > 0,
  );
  // Hanya SKB tanpa PG yang dianggap mode tanpa PG; di SKD/TWK/TIU/TKP setting PG=0 tetap lulus
  const isRankingOnly = cfg.mode === 'SKB' && !hasPassingGrade;
  const showLulusBadge = !isRankingOnly && lulus;
  const showTargetBadge = cfg.target > 0 && skor >= cfg.target;
  const usedSeconds = cfg.durs[cfg.mode] * 60 - Math.max(exam.t, 0);
  const formattedDate = new Date().toLocaleDateString('id-ID', {
    dateStyle: 'long',
  });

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
      {/* Compact single-row header (scrolls away on mobile so the card dominates cleanly) */}
      <header className="border-b border-slate-200/80 bg-white/95 sm:sticky sm:top-0 sm:z-30 sm:backdrop-blur-md dark:border-slate-800 dark:bg-[#0B1120]/95">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onBackHome}
              title="Kembali ke Beranda"
              aria-label="Kembali ke Beranda"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:px-3 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Beranda</span>
            </button>
            <h1 className="truncate font-display text-sm font-bold text-[#0F1E36] sm:text-base dark:text-white">
              Hasil CAT {cfg.mode}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              disabled={isExporting}
              onClick={handleDownloadImage}
              title="Unduh Kartu PNG"
              aria-label="Unduh Kartu PNG"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:border-[#1D63ED] hover:text-[#1D63ED] disabled:opacity-60 sm:px-3.5 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Unduh PNG</span>
              <span className="sm:hidden">PNG</span>
            </button>
            <button
              type="button"
              disabled={isExporting}
              onClick={handleShareResult}
              title="Bagikan Kartu Hasil"
              aria-label="Bagikan Kartu Hasil"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:border-[#1D63ED] hover:text-[#1D63ED] disabled:opacity-60 sm:px-3.5 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5 shrink-0" />
              <span>Bagikan</span>
            </button>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#1D63ED] px-3 text-xs font-semibold text-white hover:bg-blue-700 sm:px-3.5 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Ulangi Tes</span>
              <span className="sm:hidden">Ulangi</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-3 pt-4 sm:px-6 sm:pt-6">
        {shareMsg && (
          <div className="mx-auto flex max-w-2xl items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
            <Check className="h-4 w-4 shrink-0" />
            <span>{shareMsg}</span>
          </div>
        )}

        {/* Unified Achievement Result Card (mirrors the exported PNG card 1:1) */}
        <article className="mx-auto max-w-2xl overflow-hidden rounded-[26px] border border-slate-200/90 bg-white shadow-lg shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30">
          {/* Ceremonial Hero Band */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#0F2E6E] via-[#1A52C4] to-[#2563EB] px-6 pt-7 pb-7 text-center text-white sm:px-9 sm:pt-8 sm:pb-8">
            {/* Soft radial highlight glow behind score & badges */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/10 blur-3xl"
            />

            {/* Large prominent TRYOUT seal watermark */}
            <img
              src={STAMP_TRYOUT}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -top-3 -right-4 h-28 w-28 -rotate-12 select-none object-contain opacity-[0.24] sm:-top-3 sm:-right-3 sm:h-36 sm:w-36"
            />

            <div className="relative">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-blue-100/90 uppercase">
                Hasil Simulasi CAT CPNS · Mode {cfg.mode}
              </p>

              <div className="mt-3 flex items-baseline justify-center gap-2">
                <span className="font-display text-6xl leading-none font-extrabold tracking-tight tabular-nums sm:text-7xl">
                  {skor}
                </span>
                <span className="font-display text-xl font-semibold text-blue-100/85 tabular-nums sm:text-2xl">
                  / {maks}
                </span>
              </div>

              <p className="mt-2.5 text-xs font-medium text-blue-100/85 tabular-nums">
                Durasi {formatMMSS(usedSeconds)} · {formattedDate}
              </p>

              {(showLulusBadge || showTargetBadge) && (
                <div className="mt-5 flex items-center justify-center gap-5 sm:gap-7">
                  {showLulusBadge && (
                    <figure className="flex flex-col items-center">
                      <img
                        src={BADGE_LULUS}
                        alt="Lulus Passing Grade"
                        className="h-24 w-24 object-contain drop-shadow-[0_10px_22px_rgba(6,22,64,0.45)] transition-transform duration-200 hover:scale-105 sm:h-28 sm:w-28"
                      />
                    </figure>
                  )}
                  {showTargetBadge && (
                    <figure className="flex flex-col items-center">
                      <img
                        src={BADGE_TARGET}
                        alt="Target Skor Tercapai"
                        className="h-24 w-24 object-contain drop-shadow-[0_10px_22px_rgba(6,22,64,0.45)] transition-transform duration-200 hover:scale-105 sm:h-28 sm:w-28"
                      />
                    </figure>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Card Body: Status Banner + Unified Boxed Subtest Grid */}
          <div className="space-y-4 p-4 sm:space-y-5 sm:p-6">
            <div
              className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-xs sm:px-5 sm:py-3.5 sm:text-sm ${
                isRankingOnly
                  ? 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900/70 dark:bg-blue-950/40 dark:text-blue-300'
                  : lulus
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-300'
                    : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300'
              }`}
            >
              <span className="inline-flex items-center gap-2 font-display font-bold tracking-wide uppercase">
                {isRankingOnly ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Simulasi SKB Selesai</span>
                  </>
                ) : lulus ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Lulus Passing Grade</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 shrink-0" />
                    <span>Belum Lulus Passing Grade</span>
                  </>
                )}
              </span>

              {cfg.target > 0 && (
                <span className="text-xs font-semibold tabular-nums opacity-85">
                  Target {cfg.target}:{' '}
                  {skor >= cfg.target
                    ? 'Tercapai'
                    : `Kurang ${cfg.target - skor}`}
                </span>
              )}
            </div>

            {/* Clean Boxed Subtest Grid */}
            <div
              className={`grid gap-2.5 sm:gap-3.5 ${
                entries.length === 1
                  ? 'mx-auto max-w-sm grid-cols-1'
                  : entries.length === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-3'
              }`}
            >
              {entries.map(([cat, r]) => {
                const pg = cfg.pg[cat as keyof typeof cfg.pg] || 0;
                const noPg = isRankingOnly && pg === 0;
                const catPassed = r.s >= pg;
                const pct = r.m > 0 ? Math.min(100, (r.s / r.m) * 100) : 0;
                const pgPct = r.m > 0 && pg > 0 ? Math.min(100, (pg / r.m) * 100) : 0;

                return (
                  <div
                    key={cat}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/80 p-3 sm:p-4 dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-display text-xs font-extrabold tracking-wide text-[#0F1E36] sm:text-sm dark:text-white">
                        {cat}
                      </span>
                      <span
                        className={`text-[10px] font-bold tracking-wide uppercase sm:text-[11px] ${
                          noPg
                            ? 'text-blue-600 dark:text-blue-400'
                            : catPassed
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {noPg ? 'Skor' : catPassed ? 'Lolos' : `-${pg - r.s}`}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-baseline gap-1">
                      <span className="font-display text-xl leading-none font-extrabold tabular-nums text-[#0F1E36] sm:text-2xl dark:text-white">
                        {r.s}
                      </span>
                      <span className="text-[11px] font-semibold tabular-nums text-slate-400 sm:text-xs">
                        / {r.m}
                      </span>
                    </div>

                    <div className="relative mt-2.5 h-2 w-full rounded-full bg-slate-200/90 dark:bg-slate-700">
                      <div
                        className={`h-full rounded-full ${
                          noPg
                            ? 'bg-[#1D63ED]'
                            : catPassed
                              ? 'bg-emerald-500'
                              : 'bg-rose-500'
                        }`}
                        style={{ width: `${Math.max(pct, r.s > 0 ? 6 : 0)}%` }}
                      />
                      {pg > 0 && pgPct > 0 && (
                        <span
                          aria-hidden="true"
                          className="absolute -top-0.5 h-3 w-0.5 rounded-full bg-amber-500"
                          style={{ left: `${pgPct}%` }}
                        />
                      )}
                    </div>

                    <p className="mt-2 text-[10px] font-medium leading-tight tabular-nums text-slate-500 sm:text-[11px] dark:text-slate-400">
                      {noPg
                        ? `Benar ${r.b}/${r.n}`
                        : `PG ${pg} · Benar ${r.b}/${r.n}`}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Card Footer */}
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-[11px] text-slate-400 sm:px-6 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-500">
            <span className="font-medium">Simulasi CAT CPNS</span>
            <CreatorCredit />
          </footer>
        </article>

        {/* Review Questions */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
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
