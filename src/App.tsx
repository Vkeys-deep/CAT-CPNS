import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  RotateCcw,
  Settings,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CreatorCredit } from './components/CreatorCredit';
import { ExamView } from './components/ExamView';
import { HistorySection } from './components/HistorySection';
import { QuestionBankModal } from './components/QuestionBankModal';
import { ResultView } from './components/ResultView';
import { SettingsModal } from './components/SettingsModal';
import { SimulationCard } from './components/SimulationCard';
import { StructureAndStrategy } from './components/StructureAndStrategy';
import { TopBar } from './components/TopBar';
import { TutorialModal } from './components/TutorialModal';
import {
  AppView,
  CatConfig,
  Category,
  ExamMode,
  ExamState,
  HistoryRecord,
  Question,
  ThemePreference,
} from './types/cat';
import {
  buildExamQuestions,
  DEFAULT_API,
  DEFAULT_CONFIG,
  DEFAULT_TARGETS,
  DEMO_TEXT,
  getCategoriesForMode,
  getMaxPoints,
  getPoints,
  getSkbInstansiList,
  getSkbQuestionsForInstansi,
  parseQuestions,
  parseQuestionsWithReport,
  readStorage,
  SkippedBlock,
  writeStorage,
} from './utils/catParser';

const SUBTEST_LABELS: Record<Category, string> = {
  TWK: 'Tes Wawasan Kebangsaan',
  TIU: 'Tes Intelegensia Umum',
  TKP: 'Tes Karakteristik Pribadi',
  SKB: 'Seleksi Kompetensi Bidang',
};

const VALID_MODES: ExamMode[] = ['SKD', 'TWK', 'TIU', 'TKP', 'SKB'];

function loadSafeConfig(): CatConfig {
  const raw = readStorage<Partial<CatConfig>>('cfg');
  if (!raw || typeof raw !== 'object') return DEFAULT_CONFIG;
  const mode: ExamMode = VALID_MODES.includes(raw.mode as ExamMode)
    ? (raw.mode as ExamMode)
    : DEFAULT_CONFIG.mode;
  const order: CatConfig['order'] =
    raw.order === 'cat' || raw.order === 'random' || raw.order === 'bank'
      ? raw.order
      : DEFAULT_CONFIG.order;
  const validate: CatConfig['validate'] =
    raw.validate === 'live' || raw.validate === 'end'
      ? raw.validate
      : DEFAULT_CONFIG.validate;

  return {
    mode,
    order,
    validate,
    durs: { ...DEFAULT_CONFIG.durs, ...(raw.durs && typeof raw.durs === 'object' ? raw.durs : {}) },
    n: { ...DEFAULT_CONFIG.n, ...(raw.n && typeof raw.n === 'object' ? raw.n : {}) },
    pg: { ...DEFAULT_CONFIG.pg, ...(raw.pg && typeof raw.pg === 'object' ? raw.pg : {}) },
    target: typeof raw.target === 'number' && !Number.isNaN(raw.target) ? raw.target : DEFAULT_TARGETS[mode],
    targets: {
      ...DEFAULT_TARGETS,
      ...(raw.targets && typeof raw.targets === 'object' ? raw.targets : {}),
    },
    skbInstansi:
      typeof raw.skbInstansi === 'string' && raw.skbInstansi.trim()
        ? raw.skbInstansi.trim()
        : DEFAULT_CONFIG.skbInstansi,
    api: typeof raw.api === 'string' ? raw.api : DEFAULT_CONFIG.api,
    key:
      typeof raw.key === 'string' && raw.key.trim()
        ? raw.key.trim()
        : DEFAULT_CONFIG.key,
    docs: (() => {
      const savedDocs = Array.isArray(raw.docs)
        ? raw.docs
            .filter(
              (d): d is { label: string; url: string } =>
                Boolean(d && typeof d === 'object' && typeof d.url === 'string' && d.url.trim()),
            )
            .map((d) => ({
              label: typeof d.label === 'string' ? d.label : 'Doc',
              url: d.url,
            }))
        : [];
      return savedDocs.length > 0 ? savedDocs : [...DEFAULT_CONFIG.docs];
    })(),
    paste: typeof raw.paste === 'string' ? raw.paste : DEFAULT_CONFIG.paste,
  };
}

function loadSafeBank(): Question[] {
  const saved = readStorage<unknown>('bank');
  if (Array.isArray(saved) && saved.length > 0) {
    const valid = saved.filter(
      (q): q is Question =>
        Boolean(q && typeof q === 'object' && 'soal' in q && 'cat' in q && 'opt' in q && q.opt && typeof q.opt === 'object'),
    );
    if (valid.length > 0) {
      return valid.map((q) => ({
        ...q,
        note: q.note && typeof q.note === 'object' ? q.note : {},
        src: typeof q.src === 'string' ? q.src : 'Tersimpan',
      }));
    }
  }
  return parseQuestions(DEMO_TEXT, 'Contoh');
}

function loadSafeHistory(): HistoryRecord[] {
  const saved = readStorage<unknown>('hist');
  if (!Array.isArray(saved)) return [];
  return saved.filter(
    (r): r is HistoryRecord => Boolean(r && typeof r === 'object' && 'skor' in r && 'maks' in r),
  );
}

export default function App() {
  const [cfg, setCfg] = useState<CatConfig>(loadSafeConfig);

  const [bank, setBank] = useState<Question[]>(loadSafeBank);

  const [history, setHistory] = useState<HistoryRecord[]>(loadSafeHistory);

  const [theme, setTheme] = useState<ThemePreference>(() =>
    readStorage<ThemePreference>('theme') === 'dark' ? 'dark' : 'light',
  );

  const [view, setView] = useState<AppView>('home');
  const [exam, setExam] = useState<ExamState | null>(null);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [bankListOpen, setBankListOpen] = useState(false);
  const [skippedBlocks, setSkippedBlocks] = useState<SkippedBlock[]>([]);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [tutorialTab, setTutorialTab] = useState<'cara' | 'format' | 'prompt'>('cara');

  const [syncMsg, setSyncMsg] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [homeNotice, setHomeNotice] = useState('');
  const [cloudMsg, setCloudMsg] = useState('');
  const [isLoadingCloud, setIsLoadingCloud] = useState(false);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    writeStorage('theme', theme);
  }, [theme]);

  // Persist cfg automatically
  const updateCfg = useCallback((updater: (prev: CatConfig) => CatConfig) => {
    setCfg((prev) => {
      const next = updater(prev);
      writeStorage('cfg', next);
      return next;
    });
  }, []);

  // Warn before closing tab during active exam
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (view === 'exam') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [view]);

  const finishExam = useCallback(
    (snapshot?: ExamState) => {
      const current = snapshot || exam;
      if (!current || current.done) return;

      const cats = getCategoriesForMode(cfg.mode);
      const R: Record<string, { s: number; m: number; n: number; b: number }> = {};
      cats.forEach((c) => {
        R[c] = { s: 0, m: 0, n: 0, b: 0 };
      });

      current.qs.forEach((q, idx) => {
        const bucket = R[q.cat] || (R[q.cat] = { s: 0, m: 0, n: 0, b: 0 });
        const maxP = getMaxPoints(q);
        const earned = getPoints(q, current.ans[idx]);
        bucket.m += maxP;
        bucket.n += 1;
        bucket.s += earned;
        if (current.ans[idx] && earned >= maxP) {
          bucket.b += 1;
        }
      });

      const skor = Object.values(R).reduce((acc, r) => acc + r.s, 0);
      const maks = Object.values(R).reduce((acc, r) => acc + r.m, 0);
      const lulus = Object.keys(R).every(
        (c) => R[c].s >= (cfg.pg[c as Category] || 0),
      );

      const finishedExam: ExamState = {
        ...current,
        done: true,
        R,
        skor,
        maks,
        lulus,
      };

      setExam(finishedExam);
      setView('res');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      const rec: HistoryRecord = {
        tgl: new Date().toLocaleString('id-ID'),
        mode: cfg.mode,
        skor,
        maks,
        lulus,
        detail: Object.fromEntries(Object.entries(R).map(([c, r]) => [c, r.s])),
      };

      setHistory((prev) => {
        const next = [rec, ...prev].slice(0, 50);
        writeStorage('hist', next);
        return next;
      });

      const apiUrl = (cfg.api || DEFAULT_API).trim();
      const apiKey = (cfg.key || '').trim();
      if (apiUrl && apiKey) {
        fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({
            action: 'save',
            key: apiKey,
            ...rec,
            detail: JSON.stringify(rec.detail),
          }),
        }).catch(() => {});
      }
    },
    [cfg.api, cfg.key, cfg.mode, cfg.pg, exam],
  );

  // Exam countdown timer
  useEffect(() => {
    if (view !== 'exam' || !exam || exam.done) return;
    const id = window.setInterval(() => {
      setExam((prev) => {
        if (!prev || prev.done) return prev;
        const nextT = prev.t - 1;
        if (nextT <= 0) {
          window.clearInterval(id);
          queueMicrotask(() => finishExam({ ...prev, t: 0 }));
          return { ...prev, t: 0 };
        }
        return { ...prev, t: nextT };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [view, exam?.done, finishExam]);

  const startExam = useCallback(
    (overrideCfg?: CatConfig) => {
      const activeCfg = overrideCfg || cfg;
      const qs = buildExamQuestions(bank, activeCfg);
      if (qs.length === 0) {
        const modeDesc =
          activeCfg.mode === 'SKB' && activeCfg.skbInstansi && activeCfg.skbInstansi !== 'ALL'
            ? `SKB (${activeCfg.skbInstansi})`
            : activeCfg.mode;
        setHomeNotice(
          `Bank soal untuk mode ${modeDesc} masih kosong. Muat soal terlebih dahulu melalui menu Bank Soal.`,
        );
        return;
      }
      setHomeNotice('');
      setExam({
        qs,
        ans: {},
        ragu: {},
        i: 0,
        t: (activeCfg.durs[activeCfg.mode] || 100) * 60,
        done: false,
      });
      setView('exam');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [bank, cfg],
  );

  const handleSyncBank = async () => {
    setIsSyncing(true);
    setSyncMsg('Memuat bank soal...');
    try {
      const qs: Question[] = [];
      const skipped: SkippedBlock[] = [];
      if (cfg.paste.trim()) {
        const res = parseQuestionsWithReport(cfg.paste, 'Tempel');
        qs.push(...res.questions);
        skipped.push(...res.skipped);
      }
      const docs = cfg.docs.filter((d) => d.url.trim());
      const apiUrl = (cfg.api || DEFAULT_API).trim();
      const apiKey = (cfg.key || '').trim();

      if (docs.length > 0 && !apiUrl) {
        throw new Error('URL Apps Script belum diatur.');
      }
      if (docs.length > 0 && !apiKey) {
        throw new Error('API Key belum diisi.');
      }

      for (const d of docs) {
        const match = d.url.match(/\/d\/([\w-]+)/);
        const docId = match ? match[1] : d.url.trim();
        const res = await fetch(
          `${apiUrl}?action=doc&id=${encodeURIComponent(docId)}&key=${encodeURIComponent(apiKey)}`,
        ).then((r) => r.json());
        if (!res.ok) {
          throw new Error(res.error || 'Permintaan ditolak Apps Script');
        }
        const parsed = parseQuestionsWithReport(res.text, d.label || 'Doc');
        qs.push(...parsed.questions);
        skipped.push(...parsed.skipped);
      }

      if (qs.length === 0) {
        throw new Error('Tidak ada soal valid ditemukan. Periksa format penulisan soal.');
      }

      const breakdown: Record<Category, number> = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 };
      qs.forEach((q) => {
        if (breakdown[q.cat] !== undefined) breakdown[q.cat] += 1;
      });

      setBank(qs);
      setSkippedBlocks(skipped);
      writeStorage('bank', qs);
      setSyncMsg(
        `Berhasil memuat ${qs.length} soal (TWK ${breakdown.TWK} · TIU ${breakdown.TIU} · TKP ${breakdown.TKP} · SKB ${breakdown.SKB})${
          skipped.length > 0 ? ` · ${skipped.length} blok terlewat` : ''
        }.`,
      );
      setHomeNotice('');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Kesalahan tak diketahui';
      setSyncMsg(`Gagal: ${message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleLoadDemo = () => {
    const demo = parseQuestions(DEMO_TEXT, 'Contoh');
    setBank(demo);
    setSkippedBlocks([]);
    writeStorage('bank', demo);
    setSyncMsg('Memakai soal contoh bawaan (3 soal: TWK 1 · TIU 1 · TKP 1).');
    setHomeNotice('');
  };

  const handleFetchCloudHistory = async () => {
    const apiUrl = (cfg.api || DEFAULT_API).trim();
    const apiKey = (cfg.key || '').trim();
    if (!apiUrl || !apiKey) {
      setCloudMsg('Isi URL Web App dan API Key di menu Bank Soal terlebih dahulu.');
      return;
    }
    setIsLoadingCloud(true);
    setCloudMsg('Mengambil riwayat dari Google Sheet...');
    try {
      const res = await fetch(
        `${apiUrl}?action=history&key=${encodeURIComponent(apiKey)}`,
      ).then((r) => r.json());
      if (!res.ok || !Array.isArray(res.rows)) {
        throw new Error(res.error || 'Gagal membaca data riwayat.');
      }
      const rows: HistoryRecord[] = res.rows
        .slice(1)
        .reverse()
        .map((row: unknown[]) => {
          let parsedDetail: Record<string, number> = {};
          try {
            parsedDetail = JSON.parse(String(row[5] || '{}'));
          } catch {
            parsedDetail = {};
          }
          return {
            tgl: String(row[0] || ''),
            mode: (String(row[1] || 'SKD') as ExamMode) || 'SKD',
            skor: Number(row[2] || 0),
            maks: Number(row[3] || 0),
            lulus: String(row[4] || '').toLowerCase().includes('lulus'),
            detail: parsedDetail,
          };
        });
      setHistory(rows);
      writeStorage('hist', rows);
      setCloudMsg(`Berhasil menyinkronkan ${rows.length} riwayat dari Google Sheet.`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Galat jaringan';
      setCloudMsg(`Gagal sinkronisasi: ${message}`);
    } finally {
      setIsLoadingCloud(false);
    }
  };

  const countsByCategory = useMemo(() => {
    const map: Record<Category, number> = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 };
    bank.forEach((q) => {
      if (map[q.cat] !== undefined) map[q.cat] += 1;
    });
    return map;
  }, [bank]);

  const skbInstansiList = useMemo(() => getSkbInstansiList(bank), [bank]);

  const skbFilteredCount = useMemo(
    () => getSkbQuestionsForInstansi(bank, cfg.skbInstansi).length,
    [bank, cfg.skbInstansi],
  );

  const navigateToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (view === 'exam' && exam) {
    return (
      <ExamView
        exam={exam}
        cfg={cfg}
        onPickAnswer={(idx, opt) =>
          setExam((prev) => {
            if (!prev) return prev;
            if (cfg.validate === 'live' && prev.ans[idx]) return prev;
            return { ...prev, ans: { ...prev.ans, [idx]: opt } };
          })
        }
        onToggleFlag={(idx) =>
          setExam((prev) => {
            if (!prev) return prev;
            return { ...prev, ragu: { ...prev.ragu, [idx]: !prev.ragu[idx] } };
          })
        }
        onSelectQuestion={(idx) =>
          setExam((prev) => (prev ? { ...prev, i: idx } : prev))
        }
        onFinishExam={() => finishExam()}
      />
    );
  }

  if (view === 'res' && exam) {
    return (
      <ResultView
        exam={exam}
        cfg={cfg}
        onBackHome={() => setView('home')}
        onRetry={() => startExam()}
      />
    );
  }

  const isSkbGroup = cfg.mode === 'SKB';
  const activeCategories = getCategoriesForMode(cfg.mode);

  const ctaLabel =
    cfg.mode === 'SKD'
      ? 'Mulai Simulasi SKD'
      : cfg.mode === 'SKB'
        ? 'Mulai Simulasi SKB'
        : `Mulai Latihan ${cfg.mode}`;

  const totalTargetQuestions = activeCategories.reduce(
    (sum, c) => sum + (cfg.n[c] || 0),
    0,
  );
  const maxPossibleTotal = totalTargetQuestions * 5;
  const durationMax = Math.max(180, cfg.durs[cfg.mode] || 100);
  const durationPct = Math.min(100, ((cfg.durs[cfg.mode] || 1) / durationMax) * 100);
  const targetMax = Math.max(5, maxPossibleTotal, cfg.target || 0);
  const targetPct = Math.min(100, ((cfg.target || 0) / targetMax) * 100);

  const switchMode = (nextMode: ExamMode) => {
    updateCfg((prev) => {
      const savedTargets = { ...DEFAULT_TARGETS, ...(prev.targets || {}) };
      return {
        ...prev,
        mode: nextMode,
        target: savedTargets[nextMode] ?? DEFAULT_TARGETS[nextMode],
        targets: savedTargets,
      };
    });
  };

  return (
    <div className="min-h-screen bg-[#F6F9FC] text-[#0F1E36] dark:bg-[#0B1120] dark:text-slate-100">
      <TopBar
        onOpenSettings={() => setSettingsOpen(true)}
        onNavigateSection={navigateToSection}
      />

      {/* Unified TryOut Workspace: Header -> Kartu Ringkasan -> Tombol Mulai -> Pengaturan TryOut */}
      <section
        id="simulasi"
        className="scroll-mt-20 bg-gradient-to-b from-[#EDF4FF] via-[#F6F9FC] to-[#F6F9FC] py-8 sm:py-12 dark:from-[#101C36] dark:via-[#0B1120] dark:to-[#0B1120]"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          {/* Compact Hero Title */}
          <div className="text-center">
            <CreatorCredit className="mb-2.5 justify-center" />
            <h1
              className="font-display text-3xl font-extrabold tracking-tight text-[#0F1E36] sm:text-4xl dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Simulasi <span className="text-[#1D63ED] dark:text-blue-400">CAT CPNS</span>
            </h1>

            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Pantau ringkasan paket soalmu di bawah, klik mulai saat siap, atau sesuaikan jumlah soal, passing grade, dan durasi sesuai target latihan.
            </p>
          </div>

          {/* 1. KARTU RINGKASAN (ATAS) */}
          <div className="mt-7">
            <SimulationCard
              cfg={cfg}
              bank={bank}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          </div>

          {/* Bank Soal Aktif Strip (Blok Abu di Bawah Kartu Ringkasan) */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-100/90 px-4 py-2.5 text-xs text-slate-600 tabular-nums dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
            <span>
              Bank soal aktif:{' '}
              <strong className="text-[#0F1E36] dark:text-white">{bank.length} soal</strong>
              {' · '}TWK {countsByCategory.TWK}
              {' · '}TIU {countsByCategory.TIU}
              {' · '}TKP {countsByCategory.TKP}
              {' · '}SKB {countsByCategory.SKB}
              {skippedBlocks.length > 0 && (
                <span className="ml-1.5 font-medium text-amber-700 dark:text-amber-300">
                  · {skippedBlocks.length} terlewat
                </span>
              )}
            </span>
            <button
              type="button"
              onClick={() => setBankListOpen(true)}
              className="font-semibold text-[#1D63ED] hover:underline whitespace-nowrap shrink-0 dark:text-blue-400 cursor-pointer"
            >
              Lihat Daftar
            </button>
          </div>

          {/* 2. TOMBOL MULAI (LANGSUNG DI BAWAH KARTU RINGKASAN) */}
          <div className="mt-4">
            <button
              type="button"
              onClick={() => startExam()}
              className="flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#1D63ED] px-6 py-3.5 font-display text-base font-bold text-white shadow-sm transition-colors hover:bg-blue-700 cursor-pointer"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="h-5 w-5" />
            </button>

            {homeNotice && (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
                <span className="inline-flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {homeNotice}
                </span>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="font-bold underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Buka Bank Soal
                </button>
              </div>
            )}
          </div>

          {/* 3. PENGATURAN TRYOUT TERPADU (DI BAWAH TOMBOL MULAI) */}
          <div
            id="pengaturan-tryout"
            className="mt-6 scroll-mt-24 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            {/* Clear Gear Icon + Settings Title */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-[#1D63ED] dark:bg-slate-800 dark:text-blue-400">
                  <Settings className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0F1E36] dark:text-white">
                    Pengaturan TryOut
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Setiap perubahan langsung memperbarui kartu ringkasan di atas
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    updateCfg((prev) => ({
                      ...DEFAULT_CONFIG,
                      targets: { ...DEFAULT_TARGETS },
                      api: prev.api,
                      key: prev.key,
                      docs: prev.docs,
                      paste: prev.paste,
                    }));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-[#0F1E36] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Standar</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTutorialTab('prompt');
                    setTutorialOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D63ED] hover:underline dark:text-blue-400 cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Panduan &amp; Prompt AI</span>
                </button>
              </div>
            </div>

            {/* Program & Materi Selector */}
            <div className="mt-5 space-y-5">
              <div>
                <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Program &amp; Materi Ujian
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => switchMode(cfg.mode === 'SKB' ? 'SKD' : cfg.mode)}
                    className={`rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                      !isSkbGroup
                        ? 'border-[#1D63ED] bg-[#1D63ED]/6 text-[#0F1E36] dark:border-blue-500 dark:bg-blue-500/15 dark:text-white'
                        : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300'
                    }`}
                  >
                    <span className="block font-display text-base font-bold">SKD</span>
                    <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                      TWK · TIU · TKP
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => switchMode('SKB')}
                    className={`rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                      isSkbGroup
                        ? 'border-[#1D63ED] bg-[#1D63ED]/6 text-[#0F1E36] dark:border-blue-500 dark:bg-blue-500/15 dark:text-white'
                        : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300'
                    }`}
                  >
                    <span className="block font-display text-base font-bold">SKB</span>
                    <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                      Jabatan / Formasi
                    </span>
                  </button>
                </div>

                {!isSkbGroup ? (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                    {(
                      [
                        ['SKD', 'Semua Subtes'],
                        ['TWK', 'Fokus TWK'],
                        ['TIU', 'Fokus TIU'],
                        ['TKP', 'Fokus TKP'],
                      ] as const
                    ).map(([modeKey, label]) => (
                      <button
                        key={modeKey}
                        type="button"
                        onClick={() => switchMode(modeKey)}
                        className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          cfg.mode === modeKey
                            ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-slate-700 dark:text-white'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="cfg-skb-instansi"
                        className="text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Pilih Jabatan / Formasi SKB
                      </label>
                      <span className="text-[11px] font-medium tabular-nums text-slate-500 dark:text-slate-400">
                        {skbFilteredCount} soal tersedia
                      </span>
                    </div>
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                      <select
                        id="cfg-skb-instansi"
                        value={cfg.skbInstansi}
                        onChange={(e) =>
                          updateCfg((prev) => ({
                            ...prev,
                            skbInstansi: e.target.value,
                          }))
                        }
                        className="min-h-[40px] flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-[#0F1E36] focus:border-[#1D63ED] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      >
                        <option value="ALL">
                          Semua Jabatan / Formasi ({countsByCategory.SKB} soal)
                        </option>
                        {skbInstansiList.map((inst) => {
                          const cnt = getSkbQuestionsForInstansi(bank, inst).length;
                          return (
                            <option key={inst} value={inst}>
                              {inst} ({cnt} soal)
                            </option>
                          );
                        })}
                        {cfg.skbInstansi !== 'ALL' &&
                          !skbInstansiList.some(
                            (x) => x.toLowerCase() === cfg.skbInstansi.toLowerCase(),
                          ) && (
                            <option value={cfg.skbInstansi}>
                              {cfg.skbInstansi} (0 soal)
                            </option>
                          )}
                      </select>
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      Tambahkan baris <code className="font-mono">Jabatan: Nama</code> atau <code className="font-mono">Formasi: Nama</code> di bawah <code className="font-mono">#SKB</code> pada Google Doc agar otomatis muncul di daftar ini.
                    </p>
                  </div>
                )}
              </div>

              {/* Susunan Soal & Mode Validasi */}
              <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 dark:border-slate-800">
                <div>
                  <label className="block text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    Susunan Soal
                  </label>
                  <div className="mt-2 flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                    {(cfg.mode === 'SKD'
                      ? ([
                          ['cat', 'Per Kategori'],
                          ['random', 'Acak Campur'],
                          ['bank', 'Urut Bank'],
                        ] as const)
                      : ([
                          ['cat', 'Acak'],
                          ['bank', 'Urut Bank'],
                        ] as const)
                    ).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() =>
                          updateCfg((prev) => ({ ...prev, order: val }))
                        }
                        className={`flex-1 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          (cfg.mode === 'SKD' ? cfg.order : cfg.order === 'bank' ? 'bank' : 'cat') === val
                            ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-slate-700 dark:text-white'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    {cfg.order === 'bank'
                      ? 'Soal tampil sesuai urutan asli di bank soal.'
                      : cfg.order === 'random' && cfg.mode === 'SKD'
                        ? 'Semua subtes TWK, TIU, dan TKP dicampur acak.'
                        : 'Soal diacak, tetapi tetap terkelompok rapi per subtes.'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    Mode Validasi Jawaban
                  </label>
                  <div className="mt-2 flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                    {(
                      [
                        ['end', 'Akhir Sesi'],
                        ['live', 'Per Klik'],
                      ] as const
                    ).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() =>
                          updateCfg((prev) => ({ ...prev, validate: val }))
                        }
                        className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          cfg.validate === val
                            ? 'bg-white text-[#0F1E36] shadow-xs dark:bg-slate-700 dark:text-white'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    {cfg.validate === 'live'
                      ? 'Kunci & pembahasan muncul langsung setelah memilih opsi.'
                      : 'Simulasi ujian nyata: hasil dan pembahasan muncul di akhir.'}
                  </p>
                </div>
              </div>

              {/* Sliders: Jumlah Soal & Passing Grade per Subtes */}
              <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    Jumlah Soal &amp; Ambang Batas (Passing Grade)
                  </p>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Geser slider atau ketik angka langsung
                  </span>
                </div>

                <div className="mt-3 space-y-4">
                  {activeCategories.map((cat) => {
                    const countVal = cfg.n[cat] ?? 0;
                    const countSliderMax = Math.max(cat === 'SKB' ? 120 : 75, countVal);
                    const countPct = Math.min(100, (countVal / countSliderMax) * 100);

                    const maxScoreCat = Math.max(5, countVal * 5);
                    const pgVal = cfg.pg[cat] ?? 0;
                    const pgSliderMax = Math.max(maxScoreCat, pgVal);
                    const pgPct = Math.min(100, (pgVal / pgSliderMax) * 100);
                    const pgStep = cat === 'TKP' ? 1 : 5;

                    return (
                      <div
                        key={cat}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div>
                            <span className="font-display text-sm font-bold text-[#0F1E36] dark:text-white">
                              {cat}
                            </span>
                            <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                              {SUBTEST_LABELS[cat]}
                            </span>
                          </div>
                          <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
                            Skor maks {countVal * 5} · Bank tersedia{' '}
                            {cat === 'SKB' ? skbFilteredCount : countsByCategory[cat]}
                          </span>
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                          {/* Jumlah Soal Slider */}
                          <div>
                            <div className="flex items-center justify-between text-xs">
                              <label
                                htmlFor={`cfg-n-${cat}`}
                                className="font-semibold text-slate-600 dark:text-slate-300"
                              >
                                Jumlah Soal
                              </label>
                              <span className="tabular-nums text-slate-400">
                                0–{countSliderMax} butir
                              </span>
                            </div>
                            <div className="mt-1.5 flex items-center gap-3">
                              <input
                                id={`cfg-n-${cat}`}
                                type="range"
                                min={0}
                                max={countSliderMax}
                                step={1}
                                value={countVal}
                                onChange={(e) => {
                                  const nextN = Math.max(0, Number(e.target.value));
                                  updateCfg((prev) => ({
                                    ...prev,
                                    n: { ...prev.n, [cat]: nextN },
                                  }));
                                }}
                                className="cat-slider w-full"
                                style={{
                                  background: `linear-gradient(to right, #1D63ED ${countPct}%, rgba(148,163,184,0.28) ${countPct}%)`,
                                }}
                              />
                              <input
                                type="number"
                                aria-label={`Jumlah soal ${cat}`}
                                min={0}
                                value={countVal}
                                onChange={(e) => {
                                  const nextN = Math.max(0, Number(e.target.value) || 0);
                                  updateCfg((prev) => ({
                                    ...prev,
                                    n: { ...prev.n, [cat]: nextN },
                                  }));
                                }}
                                className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-center font-display text-sm font-bold tabular-nums text-[#0F1E36] focus:border-[#1D63ED] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                              />
                            </div>
                          </div>

                          {/* Passing Grade Slider */}
                          <div>
                            <div className="flex items-center justify-between text-xs">
                              <label
                                htmlFor={`cfg-pg-${cat}`}
                                className="font-semibold text-slate-600 dark:text-slate-300"
                              >
                                Passing Grade
                              </label>
                              <span className="tabular-nums text-slate-400">
                                maks {pgSliderMax}
                              </span>
                            </div>
                            <div className="mt-1.5 flex items-center gap-3">
                              <input
                                id={`cfg-pg-${cat}`}
                                type="range"
                                min={0}
                                max={pgSliderMax}
                                step={pgStep}
                                value={pgVal}
                                onChange={(e) => {
                                  const nextPg = Math.max(0, Number(e.target.value));
                                  updateCfg((prev) => ({
                                    ...prev,
                                    pg: { ...prev.pg, [cat]: nextPg },
                                  }));
                                }}
                                className="cat-slider w-full"
                                style={{
                                  background: `linear-gradient(to right, #1D63ED ${pgPct}%, rgba(148,163,184,0.28) ${pgPct}%)`,
                                }}
                              />
                              <input
                                type="number"
                                aria-label={`Passing grade ${cat}`}
                                min={0}
                                value={pgVal}
                                onChange={(e) => {
                                  const nextPg = Math.max(0, Number(e.target.value) || 0);
                                  updateCfg((prev) => ({
                                    ...prev,
                                    pg: { ...prev.pg, [cat]: nextPg },
                                  }));
                                }}
                                className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-center font-display text-sm font-bold tabular-nums text-[#0F1E36] focus:border-[#1D63ED] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                              />
                            </div>
                          </div>
                        </div>
                        {cat === 'SKB' && (
                          <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                            Standar BKN: SKB CAT umumnya <strong className="font-semibold">tanpa PG nasional</strong> (peringkat murni, 100 soal / 90 menit untuk teori atau 80 soal untuk dominan hitungan). Bobot nilai akhir: <strong className="font-semibold">60% SKB + 40% SKD</strong>.
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Durasi & Target Skor Sliders */}
              <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 dark:border-slate-800">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="cfg-dur"
                      className="font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Durasi Ujian (menit)
                    </label>
                    <span className="tabular-nums text-slate-400">
                      1–{durationMax} menit
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <input
                      id="cfg-dur"
                      type="range"
                      min={1}
                      max={durationMax}
                      step={1}
                      value={cfg.durs[cfg.mode]}
                      onChange={(e) =>
                        updateCfg((prev) => ({
                          ...prev,
                          durs: {
                            ...prev.durs,
                            [prev.mode]: Math.max(1, Number(e.target.value)),
                          },
                        }))
                      }
                      className="cat-slider w-full"
                      style={{
                        background: `linear-gradient(to right, #1D63ED ${durationPct}%, rgba(148,163,184,0.28) ${durationPct}%)`,
                      }}
                    />
                    <input
                      type="number"
                      aria-label="Durasi ujian dalam menit"
                      min={1}
                      value={cfg.durs[cfg.mode]}
                      onChange={(e) =>
                        updateCfg((prev) => ({
                          ...prev,
                          durs: {
                            ...prev.durs,
                            [prev.mode]: Math.max(1, Number(e.target.value) || 1),
                          },
                        }))
                      }
                      className="w-20 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-center font-display text-sm font-bold tabular-nums text-[#0F1E36] focus:border-[#1D63ED] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="cfg-target"
                      className="font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Target Skor Akhir
                    </label>
                    <span className="tabular-nums text-slate-400">
                      maks {targetMax}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <input
                      id="cfg-target"
                      type="range"
                      min={0}
                      max={targetMax}
                      step={5}
                      value={cfg.target}
                      onChange={(e) => {
                        const nextTarget = Math.max(0, Number(e.target.value));
                        updateCfg((prev) => ({
                          ...prev,
                          target: nextTarget,
                          targets: {
                            ...DEFAULT_TARGETS,
                            ...(prev.targets || {}),
                            [prev.mode]: nextTarget,
                          },
                        }));
                      }}
                      className="cat-slider w-full"
                      style={{
                        background: `linear-gradient(to right, #1D63ED ${targetPct}%, rgba(148,163,184,0.28) ${targetPct}%)`,
                      }}
                    />
                    <input
                      type="number"
                      aria-label="Target skor akhir"
                      min={0}
                      value={cfg.target}
                      onChange={(e) => {
                        const nextTarget = Math.max(0, Number(e.target.value) || 0);
                        updateCfg((prev) => ({
                          ...prev,
                          target: nextTarget,
                          targets: {
                            ...DEFAULT_TARGETS,
                            ...(prev.targets || {}),
                            [prev.mode]: nextTarget,
                          },
                        }));
                      }}
                      className="w-20 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-center font-display text-sm font-bold tabular-nums text-[#0F1E36] focus:border-[#1D63ED] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Tersimpan terpisah untuk mode <strong className="font-semibold">{cfg.mode}</strong> (skor maks {maxPossibleTotal}).
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Time Allocation synced with settings */}
      <StructureAndStrategy cfg={cfg} />

      {/* History Table */}
      <HistorySection
        history={history}
        hasCloudApi={Boolean((cfg.api || DEFAULT_API).trim() && (cfg.key || '').trim())}
        isLoadingCloud={isLoadingCloud}
        cloudMsg={cloudMsg}
        onFetchCloudHistory={handleFetchCloudHistory}
        onClearHistory={() => {
          setHistory([]);
          writeStorage('hist', []);
        }}
      />

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-6 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span>Simulasi CAT CPNS · Latihan TWK, TIU, TKP &amp; SKB</span>
            <span aria-hidden="true" className="hidden text-slate-300 sm:inline dark:text-slate-700">
              ·
            </span>
            <CreatorCredit />
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                setTutorialTab('cara');
                setTutorialOpen(true);
              }}
              className="font-medium hover:text-[#1D63ED] dark:hover:text-blue-400 cursor-pointer"
            >
              Cara Memasukkan Soal
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="font-medium hover:text-[#1D63ED] dark:hover:text-blue-400 cursor-pointer"
            >
              Bank Soal &amp; Apps Script
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <SettingsModal
        open={settingsOpen}
        cfg={cfg}
        bankCount={bank.length}
        countsByCategory={countsByCategory}
        skippedCount={skippedBlocks.length}
        syncMsg={syncMsg}
        isSyncing={isSyncing}
        theme={theme}
        onToggleTheme={setTheme}
        onChangeCfg={updateCfg}
        onSyncBank={handleSyncBank}
        onLoadDemo={handleLoadDemo}
        onOpenBankList={() => setBankListOpen(true)}
        onOpenTutorial={() => {
          setTutorialTab('cara');
          setTutorialOpen(true);
        }}
        onClose={() => setSettingsOpen(false)}
      />

      <QuestionBankModal
        open={bankListOpen}
        bank={bank}
        skipped={skippedBlocks}
        onClose={() => setBankListOpen(false)}
      />

      <TutorialModal
        open={tutorialOpen}
        initialTab={tutorialTab}
        onClose={() => setTutorialOpen(false)}
      />
    </div>
  );
}
