import { useState } from 'react';
import { CatConfig } from '../types/cat';
import { getCategoriesForMode } from '../utils/catParser';

interface StructureAndStrategyProps {
  cfg: CatConfig;
}

type TimeStrategyKey = 'tkp_first' | 'balanced' | 'tiu_focus';

interface SegmentItem {
  label: string;
  short: string;
  detail: string;
  pct: number;
  color: string;
  dot: string;
}

export function StructureAndStrategy({ cfg }: StructureAndStrategyProps) {
  const [strategy, setStrategy] = useState<TimeStrategyKey>('tkp_first');

  const activeCats = getCategoriesForMode(cfg.mode);
  const totalMin = cfg.durs[cfg.mode] || 100;
  const totalQuestions = activeCats.reduce((acc, c) => acc + (cfg.n[c] || 0), 0);
  const avgSec = totalQuestions > 0 ? Math.round((totalMin * 60) / totalQuestions) : 0;

  const skdPresets: Record<
    TimeStrategyKey,
    { label: string; desc: string; segments: SegmentItem[] }
  > = {
    tkp_first: {
      label: 'TKP Dulu',
      desc: 'Selesaikan TKP lebih awal saat fokus masih segar agar poin maksimal.',
      segments: [
        {
          label: 'TKP',
          short: 'TKP',
          detail: `TKP (${cfg.n.TKP} soal) — kerjakan lebih dulu`,
          pct: 25,
          color: 'bg-emerald-500 text-white',
          dot: 'bg-emerald-500',
        },
        {
          label: 'TWK',
          short: 'TWK',
          detail: `TWK (${cfg.n.TWK} soal) — bacaan & pilar negara`,
          pct: 25,
          color: 'bg-rose-500 text-white',
          dot: 'bg-rose-500',
        },
        {
          label: 'TIU',
          short: 'TIU',
          detail: `TIU (${cfg.n.TIU} soal) — hitungan dan logika`,
          pct: 40,
          color: 'bg-[#1D63ED] text-white',
          dot: 'bg-[#1D63ED]',
        },
        {
          label: 'Cek',
          short: 'Cek',
          detail: 'Cek ulang soal ragu-ragu & belum terjawab',
          pct: 10,
          color: 'bg-slate-400 text-white dark:bg-slate-600',
          dot: 'bg-slate-400',
        },
      ],
    },
    balanced: {
      label: 'Berurutan',
      desc: 'Mengikuti urutan baku TWK → TIU → TKP dengan cadangan waktu pengecekan.',
      segments: [
        {
          label: 'TWK',
          short: 'TWK',
          detail: `TWK (${cfg.n.TWK} soal) — sesi pembuka`,
          pct: 27,
          color: 'bg-rose-500 text-white',
          dot: 'bg-rose-500',
        },
        {
          label: 'TIU',
          short: 'TIU',
          detail: `TIU (${cfg.n.TIU} soal) — numerik & figural`,
          pct: 33,
          color: 'bg-[#1D63ED] text-white',
          dot: 'bg-[#1D63ED]',
        },
        {
          label: 'TKP',
          short: 'TKP',
          detail: `TKP (${cfg.n.TKP} soal) — studi kasus`,
          pct: 32,
          color: 'bg-emerald-500 text-white',
          dot: 'bg-emerald-500',
        },
        {
          label: 'Cek',
          short: 'Cek',
          detail: 'Cek ulang jawaban kosong atau ragu',
          pct: 8,
          color: 'bg-slate-400 text-white dark:bg-slate-600',
          dot: 'bg-slate-400',
        },
      ],
    },
    tiu_focus: {
      label: 'Ekstra TIU',
      desc: 'Memberi ruang waktu lebih panjang untuk soal hitungan, deret, dan analitis.',
      segments: [
        {
          label: 'TKP',
          short: 'TKP',
          detail: `TKP (${cfg.n.TKP} soal) — cepat & taktis`,
          pct: 22,
          color: 'bg-emerald-500 text-white',
          dot: 'bg-emerald-500',
        },
        {
          label: 'TWK',
          short: 'TWK',
          detail: `TWK (${cfg.n.TWK} soal) — ringkas`,
          pct: 23,
          color: 'bg-rose-500 text-white',
          dot: 'bg-rose-500',
        },
        {
          label: 'TIU',
          short: 'TIU',
          detail: `TIU (${cfg.n.TIU} soal) — alokasi ekstra`,
          pct: 45,
          color: 'bg-[#1D63ED] text-white',
          dot: 'bg-[#1D63ED]',
        },
        {
          label: 'Cek',
          short: 'Cek',
          detail: 'Tinjau ulang soal ragu-ragu',
          pct: 10,
          color: 'bg-slate-400 text-white dark:bg-slate-600',
          dot: 'bg-slate-400',
        },
      ],
    },
  };

  const singleModeSegments: SegmentItem[] = [
    {
      label: cfg.mode,
      short: `${cfg.mode} (85%)`,
      detail: `Pengerjaan utama ${cfg.mode} (${totalQuestions} soal)`,
      pct: 85,
      color: 'bg-[#1D63ED] text-white',
      dot: 'bg-[#1D63ED]',
    },
    {
      label: 'Cek',
      short: 'Cek (15%)',
      detail: 'Tinjau ulang soal ragu-ragu & pastikan semua terisi',
      pct: 15,
      color: 'bg-slate-400 text-white dark:bg-slate-600',
      dot: 'bg-slate-400',
    },
  ];

  const isSkd = cfg.mode === 'SKD';
  const activePreset = skdPresets[strategy];
  const segments = isSkd ? activePreset.segments : singleModeSegments;

  return (
    <section
      id="strategi-waktu"
      className="scroll-mt-24 border-y border-slate-200/80 bg-white py-10 dark:border-slate-800 dark:bg-slate-900/50"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#1D63ED] dark:text-blue-400">
              Manajemen Waktu
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F1E36] dark:text-white">
              Atur {totalMin} menit dengan cerdas
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Sesuai pengaturan aktifmu ({totalQuestions} soal · {totalMin} menit), rata-rata waktumu adalah{' '}
              <strong className="tabular-nums text-[#0F1E36] dark:text-white">
                {avgSec} detik per soal
              </strong>
              .
            </p>
          </div>

          {isSkd && (
            <div className="flex items-center gap-1 self-start rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {(Object.keys(skdPresets) as TimeStrategyKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStrategy(key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    strategy === key
                      ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-[#0F1E36] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {skdPresets[key].label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isSkd
              ? activePreset.desc
              : `Alokasi waktu ideal untuk mode latihan ${cfg.mode} agar semua soal selesai tepat waktu.`}
          </p>

          {/* Proportional timeline bar */}
          <div className="mt-4 flex h-11 w-full overflow-hidden rounded-xl border border-slate-200/70 dark:border-slate-700">
            {segments.map((seg) => (
              <div
                key={seg.label}
                style={{ width: `${seg.pct}%` }}
                className={`flex items-center justify-center text-xs font-bold transition-all duration-300 ${seg.color}`}
              >
                {seg.short}
              </div>
            ))}
          </div>

          {/* Minute breakdown list */}
          <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {segments.map((seg) => {
              const mins = Math.max(1, Math.round((seg.pct / 100) * totalMin));
              return (
                <li
                  key={seg.label}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200">
                    <span className={`h-3 w-3 rounded-sm shrink-0 ${seg.dot}`} />
                    <span>{seg.detail}</span>
                  </div>
                  <span className="font-semibold tabular-nums text-[#0F1E36] whitespace-nowrap shrink-0 dark:text-white">
                    {mins} menit
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
