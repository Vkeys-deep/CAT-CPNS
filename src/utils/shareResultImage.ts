import { CatConfig, Category, ExamState } from '../types/cat';
import { formatMMSS } from './catParser';

const ASSET_ALFIAN_BLUE = './assets/aistudio/Alfian_Logo_Blue_691122fb.png';
const ASSET_AISTUDIO_BLUE = './assets/aistudio/AiStudio_Logo_Blue_5e341431.png';
const ASSET_BADGE_LULUS = './assets/aistudio/Lencana_Lulus_Passing_Grade_34e6c720.png';
const ASSET_BADGE_TARGET = './assets/aistudio/Lencana_Target_Skor_Tercapai_80f4b077.png';
const ASSET_STAMP_TRYOUT = './assets/aistudio/Stempel_TRYOUT_49008da0.png';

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

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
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
  const hasPassingGrade = entries.some(
    ([cat]) => (cfg.pg[cat as Category] || 0) > 0,
  );
  const showLulusBadge = hasPassingGrade && lulus;
  const showTargetBadge = cfg.target > 0 && skor >= cfg.target;
  const usedSeconds = cfg.durs[cfg.mode] * 60 - Math.max(exam.t, 0);

  // Preload all needed assets in parallel
  const [alfianLogo, aiStudioLogo, stampImg, lulusBadgeImg, targetBadgeImg] =
    await Promise.all([
      loadImage(ASSET_ALFIAN_BLUE),
      loadImage(ASSET_AISTUDIO_BLUE),
      loadImage(ASSET_STAMP_TRYOUT),
      showLulusBadge ? loadImage(ASSET_BADGE_LULUS) : Promise.resolve(null),
      showTargetBadge ? loadImage(ASSET_BADGE_TARGET) : Promise.resolve(null),
    ]);

  const width = 1080;
  const baseHeight = 696;
  const rowHeight = 136;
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
  const headerH = 248;
  ctx.save();
  roundRect(ctx, pad, pad, cardW, headerH, 32);
  ctx.clip();
  const grad = ctx.createLinearGradient(pad, pad, pad + cardW, pad + headerH);
  grad.addColorStop(0, '#14377D');
  grad.addColorStop(0.55, '#1D54C4');
  grad.addColorStop(1, '#2371E8');
  ctx.fillStyle = grad;
  ctx.fillRect(pad, pad, cardW, headerH);

  // Subtle decorative TRYOUT stamp watermark on the right side of header
  if (stampImg) {
    ctx.save();
    const stampSize = 118;
    const stampCenterX = pad + cardW - 320;
    const stampCenterY = pad + headerH / 2 + 8;
    ctx.translate(stampCenterX, stampCenterY);
    ctx.rotate((-11 * Math.PI) / 180);
    ctx.globalAlpha = 0.24;
    ctx.drawImage(
      stampImg,
      -stampSize / 2,
      -stampSize / 2,
      stampSize,
      stampSize,
    );
    ctx.restore();
  }
  ctx.restore();

  // Header copy
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(219, 234, 254, 0.9)';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `HASIL SIMULASI CAT CPNS · MODE ${cfg.mode}`,
    pad + 48,
    pad + 68,
  );

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 84px "Outfit", system-ui, sans-serif';
  ctx.fillText(`${skor}`, pad + 48, pad + 168);

  const scoreWidth = ctx.measureText(`${skor}`).width;
  ctx.fillStyle = 'rgba(219, 234, 254, 0.85)';
  ctx.font = '600 34px "Outfit", system-ui, sans-serif';
  const maxLabel = `/ ${maks}`;
  const maxX = pad + 62 + scoreWidth;
  ctx.fillText(maxLabel, maxX, pad + 168);

  // Earned badges beside score (only drawn when earned)
  const badgesToDraw = [lulusBadgeImg, targetBadgeImg].filter(
    (img): img is HTMLImageElement => Boolean(img),
  );
  if (badgesToDraw.length > 0) {
    const maxWidth = ctx.measureText(maxLabel).width;
    const badgeSize = 96;
    const badgeGap = 14;
    const badgeStartX = maxX + maxWidth + 28;
    const badgeY = pad + 88;

    badgesToDraw.forEach((img, idx) => {
      const bx = badgeStartX + idx * (badgeSize + badgeGap);
      if (bx + badgeSize <= pad + cardW - 390) {
        ctx.save();
        ctx.shadowColor = 'rgba(8, 26, 68, 0.34)';
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 6;
        ctx.drawImage(img, bx, badgeY, badgeSize, badgeSize);
        ctx.restore();
      }
    });
  }

  // Duration & Date on right of header
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `Durasi: ${formatMMSS(usedSeconds)}`,
    pad + cardW - 48,
    pad + 128,
  );
  ctx.fillStyle = 'rgba(219, 234, 254, 0.85)';
  ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    new Date().toLocaleDateString('id-ID', { dateStyle: 'long' }),
    pad + cardW - 48,
    pad + 166,
  );
  ctx.textAlign = 'left';

  // Status banner
  const statusY = pad + headerH + 34;
  const bannerBg = !hasPassingGrade
    ? '#EFF6FF'
    : lulus
      ? '#ECFDF5'
      : '#FFF1F2';
  const bannerBorder = !hasPassingGrade
    ? '#BFDBFE'
    : lulus
      ? '#A7F3D0'
      : '#FECDD3';
  const bannerTextColor = !hasPassingGrade
    ? '#1D4ED8'
    : lulus
      ? '#047857'
      : '#BE123C';
  const statusLabel = !hasPassingGrade
    ? '● SELESAI · SISTEM PERINGKAT'
    : lulus
      ? '✔ LULUS PASSING GRADE'
      : '✘ BELUM LULUS PASSING GRADE';

  ctx.fillStyle = bannerBg;
  roundRect(ctx, pad + 48, statusY, cardW - 96, 74, 18);
  ctx.fill();
  ctx.strokeStyle = bannerBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = bannerTextColor;
  ctx.font = '700 25px "Plus Jakarta Sans", system-ui, sans-serif';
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

    ctx.fillStyle =
      pg === 0 ? '#1D63ED' : catPassed ? '#10B981' : '#F43F5E';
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

    ctx.fillStyle =
      pg === 0 ? '#1D4ED8' : catPassed ? '#047857' : '#BE123C';
    ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      pg === 0 ? 'TANPA PG' : catPassed ? 'LOLOS PG' : `KURANG ${pg - r.s}`,
      pad + cardW - 76,
      y + 82,
    );
    ctx.textAlign = 'left';

    y += rowHeight;
  });

  // Footer with aligned symmetrical Alfian + AI Studio logos
  const footerCenterY = height - pad - 42;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    'Simulasi CAT CPNS · Laporan Hasil Latihan',
    pad + 48,
    footerCenterY,
  );

  // Measure right-to-left credit items for exact optical symmetry
  const iconSize = 20;
  const iconTextGap = 8;
  const sepText = '·';
  const leftPart = 'by Alfian';
  const rightPart = 'Built with AI Studio';
  const fontSpec = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.font = fontSpec;

  const rightPartW = ctx.measureText(rightPart).width;
  const sepW = ctx.measureText(sepText).width;
  const leftPartW = ctx.measureText(leftPart).width;

  let cursorX = pad + cardW - 48;

  // "Built with AI Studio"
  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748B';
  ctx.fillText(rightPart, cursorX, footerCenterY);
  cursorX -= rightPartW + iconTextGap;

  // AI Studio Blue icon
  if (aiStudioLogo) {
    ctx.drawImage(
      aiStudioLogo,
      cursorX - iconSize,
      footerCenterY - iconSize / 2,
      iconSize,
      iconSize,
    );
    cursorX -= iconSize + 12;
  } else {
    cursorX -= 4;
  }

  // Separator dot
  ctx.fillStyle = '#CBD5E1';
  ctx.fillText(sepText, cursorX, footerCenterY);
  cursorX -= sepW + 12;

  // "by Alfian"
  ctx.fillStyle = '#475569';
  ctx.fillText(leftPart, cursorX, footerCenterY);
  cursorX -= leftPartW + iconTextGap;

  // Alfian Blue icon
  if (alfianLogo) {
    ctx.drawImage(
      alfianLogo,
      cursorX - iconSize,
      footerCenterY - iconSize / 2,
      iconSize,
      iconSize,
    );
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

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

  const hasPassingGrade = Object.keys(R).some(
    (cat) => (cfg.pg[cat as Category] || 0) > 0,
  );
  const statusTxt = !hasPassingGrade
    ? 'Selesai · Sistem Peringkat'
    : lulus
      ? 'Lulus Passing Grade'
      : 'Belum Lulus Passing Grade';

  const lines = [
    `Hasil Simulasi CAT CPNS (${cfg.mode})`,
    `Skor Akhir: ${skor} / ${maks} — ${statusTxt}`,
    `Durasi: ${formatMMSS(usedSeconds)}`,
    '',
    ...Object.entries(R).map(([cat, r]) => {
      const pg = cfg.pg[cat as Category] || 0;
      const status = pg === 0 ? 'Tanpa PG' : r.s >= pg ? 'Lolos' : `Kurang ${pg - r.s}`;
      return `- ${cat}: ${r.s}/${r.m} (PG ${pg || '-'} · ${status})`;
    }),
  ];
  return lines.join('\n');
}
