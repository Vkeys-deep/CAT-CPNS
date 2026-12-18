import { CheckCircle2, CloudDownload, Trash2, XCircle } from 'lucide-react';
import { HistoryRecord } from '../types/cat';

interface HistorySectionProps {
  history: HistoryRecord[];
  hasCloudApi: boolean;
  isLoadingCloud: boolean;
  cloudMsg: string;
  onFetchCloudHistory: () => void;
  onClearHistory: () => void;
}

export function HistorySection({
  history,
  hasCloudApi,
  isLoadingCloud,
  cloudMsg,
  onFetchCloudHistory,
  onClearHistory,
}: HistorySectionProps) {
  return (
    <section id="riwayat" className="scroll-mt-24 py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#1D63ED] dark:text-blue-400">
              Catatan Progres
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F1E36] dark:text-white">
              Riwayat Simulasi Terakhir
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasCloudApi && (
              <button
                type="button"
                disabled={isLoadingCloud}
                onClick={onFetchCloudHistory}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#1D63ED] hover:text-[#1D63ED] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
              >
                <CloudDownload className="h-3.5 w-3.5" />
                <span>{isLoadingCloud ? 'Mengambil...' : 'Sinkron dari Sheet'}</span>
              </button>
            )}
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Bersihkan</span>
              </button>
            )}
          </div>
        </div>

        {cloudMsg && (
          <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            {cloudMsg}
          </p>
        )}

        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          {history.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Belum ada riwayat simulasi tersimpan. Pilih materi di atas lalu mulai tes pertamamu.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Waktu Selesai</th>
                    <th className="px-5 py-3">Mode</th>
                    <th className="px-5 py-3">Rincian</th>
                    <th className="px-5 py-3">Skor</th>
                    <th className="px-5 py-3">Status PG</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {history.slice(0, 10).map((row, idx) => {
                    const pct = row.maks > 0 ? Math.round((row.skor / row.maks) * 100) : 0;
                    const detailEntries = Object.entries(row.detail || {});
                    return (
                      <tr key={`${row.tgl}-${idx}`} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                        <td className="px-5 py-3.5 text-slate-600 tabular-nums whitespace-nowrap dark:text-slate-300">
                          {row.tgl}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-[#0F1E36] whitespace-nowrap dark:text-white">
                          {row.mode}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          {detailEntries.length > 0
                            ? detailEntries.map(([c, val], i) => (
                                <span key={c}>
                                  {i > 0 && ' · '}
                                  {c} {val}
                                </span>
                              ))
                            : '—'}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <span className="font-display font-bold tabular-nums text-[#0F1E36] dark:text-white">
                              {row.skor}
                              <span className="font-normal text-slate-400">/{row.maks}</span>
                            </span>
                            <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-slate-100 sm:block dark:bg-slate-800">
                              <div
                                className="h-full rounded-full bg-[#1D63ED]"
                                style={{ width: `${Math.min(100, pct)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                              row.lulus
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {row.lulus ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                <span>Lulus PG</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="h-3.5 w-3.5 shrink-0" />
                                <span>Belum PG</span>
                              </>
                            )}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
