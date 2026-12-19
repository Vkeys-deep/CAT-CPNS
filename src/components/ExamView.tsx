import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flag,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CatConfig, ExamState, Question } from '../types/cat';
import { formatMMSS, getMaxPoints, getPoints } from '../utils/catParser';
import { RichContent } from './RichContent';

interface ExamViewProps {
  exam: ExamState;
  cfg: CatConfig;
  onPickAnswer: (index: number, option: string) => void;
  onToggleFlag: (index: number) => void;
  onSelectQuestion: (index: number) => void;
  onFinishExam: () => void;
}

export function QuestionExplanation({ q, answer }: { q: Question; answer?: string }) {
  const isCorrect = answer === q.jawab;
  const pts = getPoints(q, answer);
  const maxPts = getMaxPoints(q);

  return (
    <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/90 p-5 text-sm dark:border-slate-700 dark:bg-slate-800/60">
      <div className="flex items-center gap-2 font-display text-sm font-bold">
        {q.skor ? (
          <span className="text-[#1D63ED] dark:text-blue-400">
            Skor jawabanmu: {pts} dari {maxPts}
          </span>
        ) : answer ? (
          isCorrect ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              Jawaban benar · Kunci: {q.jawab}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
              <XCircle className="h-4 w-4" />
              Jawaban kurang tepat · Kunci: {q.jawab}
            </span>
          )
        ) : (
          <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <HelpCircle className="h-4 w-4" />
            Belum dijawab · Kunci: {q.jawab}
          </span>
        )}
      </div>

      {q.pembahasan && (
        <div className="mt-3">
          <h4 className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Pembahasan
          </h4>
          <p className="mt-1 whitespace-pre-line leading-relaxed text-slate-700 dark:text-slate-200">
            <RichContent text={q.pembahasan} />
          </p>
        </div>
      )}

      {q.hitungan && (
        <div className="mt-3">
          <h4 className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Perhitungan
          </h4>
          <div className="mt-1 whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <RichContent text={q.hitungan} />
          </div>
        </div>
      )}

      {q.detail && (
        <div className="mt-3">
          <h4 className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Detail Terkait
          </h4>
          <p className="mt-1 whitespace-pre-line leading-relaxed text-slate-700 dark:text-slate-200">
            <RichContent text={q.detail} />
          </p>
        </div>
      )}

      {Object.keys(q.note).length > 0 && (
        <div className="mt-3">
          <h4 className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Penjelasan Tiap Opsi
          </h4>
          <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {Object.keys(q.opt).map((k) => (
              <li key={k}>
                <strong className="text-[#0F1E36] dark:text-white">{k}</strong>
                {q.skor ? ` (skor ${q.skor[k] ?? 0})` : ''}:{' '}
                <RichContent text={q.note[k] || '-'} compact />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function ExamView({
  exam,
  cfg,
  onPickAnswer,
  onToggleFlag,
  onSelectQuestion,
  onFinishExam,
}: ExamViewProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const q = exam.qs[exam.i];
  const currentAnswer = exam.ans[exam.i];
  const isLocked = Boolean(cfg.validate === 'live' && currentAnswer);
  const total = exam.qs.length;
  const answeredCount = Object.keys(exam.ans).length;
  const progressPct = total > 0 ? Math.round((answeredCount / total) * 100) : 0;

  // Keyboard shortcuts: A-E for options, ArrowLeft/ArrowRight for navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (confirmOpen) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const key = e.key.toUpperCase();
      if (['A', 'B', 'C', 'D', 'E'].includes(key) && q.opt[key]) {
        if (!(cfg.validate === 'live' && exam.ans[exam.i])) {
          onPickAnswer(exam.i, key);
        }
      } else if (e.key === 'ArrowRight' && exam.i < total - 1) {
        onSelectQuestion(exam.i + 1);
      } else if (e.key === 'ArrowLeft' && exam.i > 0) {
        onSelectQuestion(exam.i - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cfg.validate, confirmOpen, exam.ans, exam.i, onPickAnswer, onSelectQuestion, q.opt, total]);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F6F9FC] dark:bg-[#0B1120]">
      {/* Compact Sticky Exam Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0B1120]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="font-display text-base font-bold text-[#0F1E36] truncate dark:text-white">
              Simulasi CAT {cfg.mode}
            </p>
            <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Terjawab {answeredCount} dari {total} soal
            </p>
          </div>

          <div className="hidden flex-1 max-w-xs items-center gap-3 md:flex">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-[#1D63ED] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
              {progressPct}%
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div
              className={`rounded-xl px-3.5 py-2 font-mono text-base font-bold tabular-nums sm:text-lg ${
                exam.t <= 300
                  ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                  : 'bg-[#1D63ED]/10 text-[#1D63ED] dark:bg-blue-500/15 dark:text-blue-300'
              }`}
            >
              {formatMMSS(exam.t)}
            </div>

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="min-h-[40px] rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-rose-700 whitespace-nowrap cursor-pointer"
            >
              Selesai
            </button>
          </div>
        </div>
      </header>

      {/* Main Two-Zone CAT Layout */}
      <main className="mx-auto grid max-w-6xl items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Question Matrix Sidebar */}
        <aside className="min-w-0 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs lg:sticky lg:top-20 lg:col-span-4 xl:col-span-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#0F1E36] dark:text-white">
              Navigasi Nomor
            </h2>
            <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
              {answeredCount}/{total}
            </span>
          </div>

          <div className="grid max-h-[45vh] grid-cols-5 gap-1.5 overflow-y-auto pr-0.5 lg:max-h-[58vh]">
            {exam.qs.map((_, idx) => {
              const isActive = idx === exam.i;
              const isFlagged = Boolean(exam.ragu[idx]);
              const isAnswered = Boolean(exam.ans[idx]);

              let btnClass =
                'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';

              if (isActive) {
                btnClass =
                  'border-[#1D63ED] bg-[#1D63ED] text-white ring-2 ring-[#1D63ED]/25';
              } else if (isFlagged) {
                btnClass =
                  'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300';
              } else if (isAnswered) {
                btnClass =
                  'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectQuestion(idx)}
                  className={`h-9 rounded-lg border text-xs font-bold tabular-nums transition-colors cursor-pointer ${btnClass}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
              Dijawab
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#1D63ED]" />
              Soal aktif
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-amber-400" />
              Ragu-ragu
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-slate-300 dark:bg-slate-600" />
              Kosong
            </span>
          </div>
        </aside>

        {/* Active Question Stage */}
        <section className="min-w-0 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-8 xl:col-span-9 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-display text-lg font-bold tabular-nums text-[#0F1E36] dark:text-white">
                Soal {exam.i + 1} dari {total}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span className="font-semibold text-[#1D63ED] dark:text-blue-400">
                {q.cat}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onToggleFlag(exam.i)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                exam.ragu[exam.i]
                  ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-600 dark:bg-amber-950/60 dark:text-amber-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span>{exam.ragu[exam.i] ? 'Ditandai Ragu' : 'Ragu-ragu'}</span>
            </button>
          </div>

          <div className="mt-5 whitespace-pre-line text-base leading-relaxed text-[#0F1E36] sm:text-[17px] dark:text-slate-100">
            <RichContent text={q.soal} />
          </div>

          {/* Options */}
          <div className="mt-6 space-y-2.5">
            {Object.keys(q.opt).map((k) => {
              const isSelected = currentAnswer === k;
              let cardStyle =
                'border-slate-200 bg-white hover:border-[#1D63ED]/60 hover:bg-blue-50/30 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-500/60 dark:hover:bg-slate-800/60';
              let badgeStyle =
                'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200';

              if (isLocked) {
                if (q.skor) {
                  if (isSelected) {
                    cardStyle =
                      'border-[#1D63ED] bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40';
                    badgeStyle = 'bg-[#1D63ED] text-white';
                  }
                } else if (k === q.jawab) {
                  cardStyle =
                    'border-emerald-500 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/40';
                  badgeStyle = 'bg-emerald-600 text-white';
                } else if (isSelected) {
                  cardStyle =
                    'border-rose-500 bg-rose-50/70 dark:border-rose-500 dark:bg-rose-950/40';
                  badgeStyle = 'bg-rose-600 text-white';
                }
              } else if (isSelected) {
                cardStyle =
                  'border-[#1D63ED] bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40';
                badgeStyle = 'bg-[#1D63ED] text-white';
              }

              return (
                <button
                  key={k}
                  type="button"
                  disabled={isLocked}
                  onClick={() => onPickAnswer(exam.i, k)}
                  className={`flex min-h-[52px] w-full items-center gap-3.5 rounded-xl border-[1.5px] px-4 py-3 text-left transition-colors ${cardStyle} ${
                    isLocked ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-bold ${badgeStyle}`}
                  >
                    {k}
                  </span>
                  <span className="flex-1 text-sm leading-relaxed font-medium text-[#0F1E36] sm:text-[15px] dark:text-slate-100">
                    <RichContent text={q.opt[k]} compact />
                  </span>
                  {isLocked && q.skor && (
                    <span className="ml-auto shrink-0 font-mono text-xs font-bold tabular-nums text-slate-500 dark:text-slate-400">
                      +{q.skor[k] ?? 0}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {isLocked && <QuestionExplanation q={q} answer={currentAnswer} />}

          {/* Footer Action Controls */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <button
              type="button"
              disabled={exam.i === 0}
              onClick={() => onSelectQuestion(exam.i - 1)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Sebelumnya</span>
            </button>

            <div className="flex items-center gap-2.5">
              {exam.i < total - 1 ? (
                <button
                  type="button"
                  onClick={() => onSelectQuestion(exam.i + 1)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#1D63ED] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 cursor-pointer"
                >
                  <span>Lanjutkan</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Selesaikan Simulasi</span>
                </button>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Custom Confirmation Modal */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <h3 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
              Selesaikan Simulasi Sekarang?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {total - answeredCount > 0
                ? `Masih ada ${total - answeredCount} soal yang belum dijawab. Kamu masih bisa kembali untuk melengkapinya atau langsung melihat hasil akhir.`
                : 'Seluruh soal sudah terjawab. Klik Selesai untuk melihat evaluasi skor dan pembahasan lengkap.'}
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="min-h-[40px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                Kembali Mengerjakan
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  onFinishExam();
                }}
                className="min-h-[40px] rounded-xl bg-[#1D63ED] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                Ya, Lihat Hasil
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
