import { CatConfig, Category, ExamState } from '../types/cat';
import { formatMMSS } from './catParser';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function generateResultCardBlob(
  exam: ExamState,
  cfg: CatConfig,
): Promise<Blob> {
  const R = exam.R || {};
  const entries = Object.entries(R);
  const skor = exam.skor ?? 0;
  const maks = exam.maks ?? 0;
  const lulus = Boolean(exam.lulus);
  const usedSeconds = cfg.durs[cfg.mode] * 60 - Math.max(exam.t, 0);

  const width = 1080;
  const baseHeight = 680;
  const rowHeight = 135;
  const height = baseHeight + entries.length * rowHeight;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas tidak tersedia');

  // Background
  ctx.fillStyle = '#F6F9FC';
  ctx.fillRect(0, 0, width, height);

  // Outer card
  const pad = 48;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, pad, pad, cardW, cardH, 32);
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Header gradient band
  ctx.save();
  roundRect(ctx, pad, pad, cardW, 240, 32);
  ctx.clip();
  const grad = ctx.createLinearGradient(pad, pad, pad + cardW, pad + 240);
  grad.addColorStop(0, '#14377D');
  grad.addColorStop(0.55, '#1D54C4');
  grad.addColorStop(1, '#2371E8');
  ctx.fillStyle = grad;
  ctx.fillRect(pad, pad, cardW, 240);
  ctx.restore();

  // Header copy
  ctx.fillStyle = 'rgba(219, 234, 254, 0.9)';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`HASIL SIMULASI CAT CPNS · MODE ${cfg.mode}`, pad + 48, pad + 64);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 84px "Outfit", system-ui, sans-serif';
  ctx.fillText(`${skor}`, pad + 48, pad + 162);

  const scoreWidth = ctx.measureText(`${skor}`).width;
  ctx.fillStyle = 'rgba(219, 234, 254, 0.85)';
  ctx.font = '600 34px "Outfit", system-ui, sans-serif';
  ctx.fillText(`/ ${maks}`, pad + 62 + scoreWidth, pad + 162);

  // Duration & Date on right of header
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Durasi: ${formatMMSS(usedSeconds)}`, pad + cardW - 48, pad + 125);
  ctx.fillStyle = 'rgba(219, 234, 254, 0.85)';
  ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(new Date().toLocaleDateString('id-ID', { dateStyle: 'long' }), pad + cardW - 48, pad + 162);
  ctx.textAlign = 'left';

  // Status banner
  const statusY = pad + 276;
  ctx.fillStyle = lulus ? '#ECFDF5' : '#FFF1F2';
  roundRect(ctx, pad + 48, statusY, cardW - 96, 74, 18);
  ctx.fill();
  ctx.strokeStyle = lulus ? '#A7F3D0' : '#FECDD3';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = lulus ? '#047857' : '#BE123C';
  ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
  const statusLabel = lulus
    ? '✔ LULUS PASSING GRADE'
    : '✘ BELUM LULUS PASSING GRADE';
  ctx.fillText(statusLabel, pad + 78, statusY + 46);

  if (cfg.target > 0) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#475569';
    ctx.font = '600 21px "Plus Jakarta Sans", system-ui, sans-serif';
    const targetTxt =
      skor >= cfg.target
        ? `Target ${cfg.target} tercapai`
        : `Target ${cfg.target} (kurang ${cfg.target - skor})`;
    ctx.fillText(targetTxt, pad + cardW - 78, statusY + 45);
    ctx.textAlign = 'left';
  }

  // Category breakdown rows
  let y = statusY + 114;
  entries.forEach(([cat, r]) => {
    const pg = cfg.pg[cat as Category] || 0;
    const catPassed = r.s >= pg;
    const pct = r.m > 0 ? Math.min(1, r.s / r.m) : 0;
    const pgPct = r.m > 0 ? Math.min(1, pg / r.m) : 0;

    ctx.fillStyle = '#F8FAFC';
    roundRect(ctx, pad + 48, y, cardW - 96, 110, 18);
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Category label
    ctx.fillStyle = '#0F1E36';
    ctx.font = '800 28px "Outfit", system-ui, sans-serif';
    ctx.fillText(cat, pad + 76, y + 48);

    ctx.fillStyle = '#64748B';
    ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      `Benar penuh ${r.b}/${r.n} · PG ${pg || '-'}`,
      pad + 76,
      y + 82,
    );

    // Progress bar in middle
    const barX = pad + 380;
    const barW = 340;
    const barY = y + 46;
    ctx.fillStyle = '#E2E8F0';
    roundRect(ctx, barX, barY, barW, 18, 9);
    ctx.fill();

    ctx.fillStyle = catPassed ? '#10B981' : '#F43F5E';
    roundRect(ctx, barX, barY, Math.max(18, barW * pct), 18, 9);
    ctx.fill();

    if (pg > 0) {
      const markerX = barX + barW * pgPct;
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(markerX - 2, barY - 6, 4, 30);
    }

    // Score on right
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0F1E36';
    ctx.font = '800 30px "Outfit", system-ui, sans-serif';
    ctx.fillText(`${r.s} / ${r.m}`, pad + cardW - 76, y + 48);

    ctx.fillStyle = catPassed ? '#047857' : '#BE123C';
    ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      catPassed ? 'LOLOS PG' : `KURANG ${pg - r.s}`,
      pad + cardW - 76,
      y + 82,
    );
    ctx.textAlign = 'left';

    y += rowHeight;
  });

  // Footer
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Simulasi CAT CPNS · Laporan Hasil Latihan', pad + 48, height - pad - 34);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Gagal membuat gambar hasil'));
    }, 'image/png');
  });
}

export function buildResultShareText(exam: ExamState, cfg: CatConfig): string {
  const R = exam.R || {};
  const skor = exam.skor ?? 0;
  const maks = exam.maks ?? 0;
  const lulus = Boolean(exam.lulus);
  const usedSeconds = cfg.durs[cfg.mode] * 60 - Math.max(exam.t, 0);

  const lines = [
    `Hasil Simulasi CAT CPNS (${cfg.mode})`,
    `Skor Akhir: ${skor} / ${maks} — ${lulus ? 'Lulus Passing Grade' : 'Belum Lulus Passing Grade'}`,
    `Durasi: ${formatMMSS(usedSeconds)}`,
    '',
    ...Object.entries(R).map(([cat, r]) => {
      const pg = cfg.pg[cat as Category] || 0;
      const status = r.s >= pg ? 'Lolos' : `Kurang ${pg - r.s}`;
      return `- ${cat}: ${r.s}/${r.m} (PG ${pg || '-'} · ${status})`;
    }),
  ];
  return lines.join('\n');
}
