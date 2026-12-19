import { AlertTriangle, CheckCircle2, Clock, Layers } from 'lucide-react';
import { CatConfig, Category, Question } from '../types/cat';
import {
  formatMMSS,
  getCategoriesForMode,
  getSkbQuestionsForInstansi,
} from '../utils/catParser';

interface SimulationCardProps {
  cfg: CatConfig;
  bank: Question[];
  onOpenSettings: () => void;
  onOpenBankList: () => void;
}

const CAT_STYLES: Record<
  Category,
  { name: string; bar: string; text: string; bgSoft: string }
> = {
  TWK: {
    name: 'TWK',
    bar: 'bg-rose-500',
    text: 'text-rose-700 dark:text-rose-300',
    bgSoft: 'bg-rose-50 dark:bg-rose-950/50',
  },
  TIU: {
    name: 'TIU',
    bar: 'bg-[#1D63ED]',
    text: 'text-blue-700 dark:text-blue-300',
    bgSoft: 'bg-blue-50 dark:bg-blue-950/50',
  },
  TKP: {
    name: 'TKP',
    bar: 'bg-emerald-500',
    text: 'text-emerald-700 dark:text-emerald-300',
    bgSoft: 'bg-emerald-50 dark:bg-emerald-950/50',
  },
  SKB: {
    name: 'SKB',
    bar: 'bg-indigo-500',
    text: 'text-indigo-700 dark:text-indigo-300',
    bgSoft: 'bg-indigo-50 dark:bg-indigo-950/50',
  },
};

export function SimulationCard({
  cfg,
  bank,
  onOpenSettings,
  onOpenBankList,
}: SimulationCardProps) {
  const activeCats = getCategoriesForMode(cfg.mode);

  const countInBank = (c: Category) =>
    c === 'SKB'
      ? getSkbQuestionsForInstansi(bank, cfg.skbInstansi).length
      : bank.filter((q) => q.cat === c).length;

  const targetTotalQuestions = activeCats.reduce((acc, c) => acc + (cfg.n[c] || 0), 0);
  const actualPlayableQuestions = activeCats.reduce(
    (acc, c) => acc + Math.min(cfg.n[c] || 0, countInBank(c)),
    0,
  );
  const durationMin = cfg.durs[cfg.mode] || 100;
  const maxScore = targetTotalQuestions * 5;
  const paceSeconds =
    targetTotalQuestions > 0 ? Math.round((durationMin * 60) / targetTotalQuestions) : 0;

  const modeHeadline =
    cfg.mode === 'SKD'
      ? 'Try Out SKD Lengkap'
      : cfg.mode === 'SKB'
        ? cfg.skbInstansi && cfg.skbInstansi !== 'ALL'
          ? `SKB · ${cfg.skbInstansi}`
          : 'Try Out SKB (Semua Formasi)'
        : `Latihan Fokus ${cfg.mode}`;

  const orderLabel =
    cfg.order === 'bank'
      ? 'Urut bank'
      : cfg.order === 'random' && cfg.mode === 'SKD'
        ? 'Acak campur'
        : 'Acak kategori';

  const bankShortage = activeCats.some((c) => countInBank(c) < (cfg.n[c] || 0));

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* Crisp architectural top band */}
      <div className="bg-gradient-to-br from-[#14377D] via-[#1D54C4] to-[#2371E8] px-6 py-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wider text-blue-100/90 uppercase">
              Kartu Ringkasan Sesi
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-white">
              {modeHeadline}
            </h2>
          </div>
          <div className="text-right">
            <span className="inline-block rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-xs whitespace-nowrap">
              {orderLabel} · {cfg.validate === 'live' ? 'Validasi per klik' : 'Evaluasi akhir'}
            </span>
          </div>
        </div>
      </div>

      {/* Primary stats row */}
      <div className="p-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Target Soal</p>
            <p className="mt-0.5 font-display text-xl font-bold tabular-nums text-[#0F1E36] dark:text-white">
              {targetTotalQuestions} butir
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Durasi Ujian</p>
            <p className="mt-0.5 font-display text-xl font-bold tabular-nums text-[#0F1E36] dark:text-white">
              {durationMin} menit
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Nilai Maksimal</p>
            <p className="mt-0.5 font-display text-xl font-bold tabular-nums text-[#0F1E36] dark:text-white">
              {maxScore}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Target Skor</p>
            <p className="mt-0.5 font-display text-xl font-bold tabular-nums text-[#1D63ED] dark:text-blue-400">
              {cfg.target || '—'}
            </p>
          </div>
        </div>

        {/* Perforated ticket divider */}
        <div className="my-5 border-t border-dashed border-slate-200 dark:border-slate-700" />

        {/* Dynamic subtest distribution */}
        <div className="space-y-3.5">
          {activeCats.map((cat) => {
            const target = cfg.n[cat] || 0;
            const pg = cfg.pg[cat] || 0;
            const available = countInBank(cat);
            const pct =
              targetTotalQuestions > 0 ? Math.round((target / targetTotalQuestions) * 100) : 0;
            const st = CAT_STYLES[cat];

            return (
              <div key={cat} className="flex items-center gap-3">
                <span
                  className={`w-12 rounded-md py-1 text-center text-xs font-bold shrink-0 ${st.bgSoft} ${st.text}`}
                >
                  {st.name}
                </span>
                <div className="flex-1">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${st.bar}`}
                      style={{ width: `${Math.max(pct, target > 0 ? 6 : 0)}%` }}
                    />
                  </div>
                </div>
                <div className="text-right text-xs font-semibold tabular-nums text-slate-600 whitespace-nowrap dark:text-slate-300">
                  <span>{target} target</span>
                  <span className="text-slate-400 dark:text-slate-500"> · PG {pg}</span>
                  <span
                    className={
                      available < target
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }
                  >
                    {' '}
                    · {available} di bank
                    {available > target
                      ? ` (+${available - target} cadangan)`
                      : available < target
                        ? ` (−${target - available})`
                        : ''}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live timer & bank readiness footer */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3 text-xs dark:bg-slate-800/70">
          <div className="flex flex-wrap items-center gap-3 text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Clock className="h-3.5 w-3.5 text-[#1D63ED] dark:text-blue-400" />
              Ritme <strong className="tabular-nums">{paceSeconds} detik</strong> / soal
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
              ·
            </span>
            <span className="font-mono font-semibold tabular-nums text-[#1D63ED] dark:text-blue-400">
              Timer {formatMMSS(durationMin * 60)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {actualPlayableQuestions === 0 ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-rose-600 dark:text-rose-400">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                Bank soal kosong
              </span>
            ) : bankShortage ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-300">
                <Layers className="h-3.5 w-3.5 shrink-0" />
                Dipakai {actualPlayableQuestions}/{targetTotalQuestions} (
                {activeCats
                  .map((c) => `${c} ${Math.min(cfg.n[c] || 0, countInBank(c))}`)
                  .join(' + ')}
                )
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                {actualPlayableQuestions} soal siap dipakai
              </span>
            )}

            <button
              type="button"
              onClick={onOpenBankList}
              className="font-semibold text-slate-600 hover:text-[#1D63ED] hover:underline whitespace-nowrap shrink-0 dark:text-slate-300 dark:hover:text-blue-400 cursor-pointer"
            >
              Cek Daftar
            </button>

            {bankShortage && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="font-bold text-[#1D63ED] hover:underline whitespace-nowrap shrink-0 dark:text-blue-400 cursor-pointer"
              >
                Muat Soal
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
