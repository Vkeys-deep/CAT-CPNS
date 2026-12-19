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
  // Hanya SKB tanpa PG yang dianggap mode tanpa PG; di SKD/TWK/TIU/TKP setting PG=0 tetap lulus
  const isRankingOnly = cfg.mode === 'SKB' && !hasPassingGrade;
  const showLulusBadge = !isRankingOnly && lulus;
  const showTargetBadge = cfg.target > 0 && skor >= cfg.target;
  const usedSeconds = cfg.durs[cfg.mode] * 60 - Math.max(exam.t, 0);
  const formattedDate = new Date().toLocaleDateString('id-ID', {
    dateStyle: 'long',
  });

  // Preload assets in parallel
  const [alfianLogo, aiStudioLogo, stampImg, lulusBadgeImg, targetBadgeImg] =
    await Promise.all([
      loadImage(ASSET_ALFIAN_BLUE),
      loadImage(ASSET_AISTUDIO_BLUE),
      loadImage(ASSET_STAMP_TRYOUT),
      showLulusBadge ? loadImage(ASSET_BADGE_LULUS) : Promise.resolve(null),
      showTargetBadge ? loadImage(ASSET_BADGE_TARGET) : Promise.resolve(null),
    ]);

  const badgesToDraw = [lulusBadgeImg, targetBadgeImg].filter(
    (img): img is HTMLImageElement => Boolean(img),
  );
  const hasBadges = badgesToDraw.length > 0;

  // Dimensions mirror the web ResultView Achievement Card 1:1
  const width = 1080;
  const pad = 48;
  const cardW = width - pad * 2;
  const headerH = hasBadges ? 470 : 280;
  const bannerGap = 38;
  const bannerH = 80;
  const gridGap = 28;
  const boxH = 224;
  const bodyBottomPad = 36;
  const footerH = 74;
  const cardH = headerH + bannerGap + bannerH + gridGap + boxH + bodyBottomPad + footerH;
  const height = cardH + pad * 2;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas tidak tersedia');

  // Outer canvas background
  ctx.fillStyle = '#F6F9FC';
  ctx.fillRect(0, 0, width, height);

  // Card surface with soft drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(15, 30, 54, 0.08)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, pad, pad, cardW, cardH, 36);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  roundRect(ctx, pad, pad, cardW, cardH, 36);
  ctx.stroke();

  // Clip full card for rounded top hero band & bottom footer strip
  ctx.save();
  roundRect(ctx, pad, pad, cardW, cardH, 36);
  ctx.clip();

  // Ceremonial Hero Band
  const grad = ctx.createLinearGradient(pad, pad, pad + cardW, pad + headerH);
  grad.addColorStop(0, '#0F2E6E');
  grad.addColorStop(0.55, '#1A52C4');
  grad.addColorStop(1, '#2563EB');
  ctx.fillStyle = grad;
  ctx.fillRect(pad, pad, cardW, headerH);

  // Soft radial spotlight glow centered behind score/badges
  const glow = ctx.createRadialGradient(
    width / 2,
    pad + headerH * 0.52,
    20,
    width / 2,
    pad + headerH * 0.52,
    340,
  );
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(pad, pad, cardW, headerH);

  // Large prominent TRYOUT seal watermark (top-right corner)
  if (stampImg) {
    ctx.save();
    const stampSize = 216;
    ctx.translate(pad + cardW - 96, pad + 92);
    ctx.rotate((-14 * Math.PI) / 180);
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

  // Centered Eyebrow
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(219, 234, 254, 0.9)';
  ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `HASIL SIMULASI CAT CPNS  ·  MODE ${cfg.mode}`,
    width / 2,
    pad + 66,
  );

  // Giant Centered Score + / maks
  ctx.font = '800 112px "Outfit", system-ui, sans-serif';
  const skorTxt = `${skor}`;
  const skorW = ctx.measureText(skorTxt).width;
  ctx.font = '600 38px "Outfit", system-ui, sans-serif';
  const maksTxt = `/ ${maks}`;
  const maksW = ctx.measureText(maksTxt).width;
  const totalScoreW = skorW + 14 + maksW;
  const scoreStartX = (width - totalScoreW) / 2;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 112px "Outfit", system-ui, sans-serif';
  ctx.fillText(skorTxt, scoreStartX, pad + 178);

  ctx.fillStyle = 'rgba(219, 234, 254, 0.85)';
  ctx.font = '600 38px "Outfit", system-ui, sans-serif';
  ctx.fillText(maksTxt, scoreStartX + skorW + 14, pad + 178);

  // Centered duration & date
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(219, 234, 254, 0.85)';
  ctx.font = '500 21px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `Durasi ${formatMMSS(usedSeconds)}  ·  ${formattedDate}`,
    width / 2,
    pad + 224,
  );

  // Prominent Achievement Badges Showcase (only drawn when earned)
  if (hasBadges) {
    const badgeSize = 162;
    const badgeGap = 38;
    const rowW =
      badgesToDraw.length * badgeSize + (badgesToDraw.length - 1) * badgeGap;
    const startX = (width - rowW) / 2;
    const badgeY = pad + 266;

    badgesToDraw.forEach((img, idx) => {
      const bx = startX + idx * (badgeSize + badgeGap);
      ctx.save();
      ctx.shadowColor = 'rgba(6, 22, 64, 0.45)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      ctx.drawImage(img, bx, badgeY, badgeSize, badgeSize);
      ctx.restore();
    });
  }

  // Body inner margins
  const innerPad = 48;
  const innerW = cardW - innerPad * 2;
  const innerX = pad + innerPad;

  // Status Banner
  const statusY = pad + headerH + bannerGap;
  const bannerBg = isRankingOnly
    ? '#EFF6FF'
    : lulus
      ? '#ECFDF5'
      : '#FFF1F2';
  const bannerBorder = isRankingOnly
    ? '#BFDBFE'
    : lulus
      ? '#A7F3D0'
      : '#FECDD3';
  const bannerTextColor = isRankingOnly
    ? '#1D4ED8'
    : lulus
      ? '#047857'
      : '#BE123C';
  const statusLabel = isRankingOnly
    ? '● SIMULASI SKB SELESAI'
    : lulus
      ? '✔ LULUS PASSING GRADE'
      : '✘ BELUM LULUS PASSING GRADE';

  ctx.fillStyle = bannerBg;
  roundRect(ctx, innerX, statusY, innerW, bannerH, 22);
  ctx.fill();
  ctx.strokeStyle = bannerBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = bannerTextColor;
  ctx.font = '800 24px "Outfit", system-ui, sans-serif';
  ctx.fillText(statusLabel, innerX + 32, statusY + bannerH / 2);

  if (cfg.target > 0) {
    ctx.textAlign = 'right';
    ctx.fillStyle = bannerTextColor;
    ctx.globalAlpha = 0.85;
    ctx.font = '600 21px "Plus Jakarta Sans", system-ui, sans-serif';
    const targetTxt =
      skor >= cfg.target
        ? `Target ${cfg.target}: Tercapai`
        : `Target ${cfg.target}: Kurang ${cfg.target - skor}`;
    ctx.fillText(targetTxt, innerX + innerW - 32, statusY + bannerH / 2);
    ctx.globalAlpha = 1;
  }

  // Unified Boxed Subtest Grid
  const gridY = statusY + bannerH + gridGap;
  const colCount = entries.length === 1 ? 1 : entries.length === 2 ? 2 : 3;
  const colGap = 22;
  const boxW =
    entries.length === 1
      ? Math.min(500, innerW)
      : (innerW - colGap * (colCount - 1)) / colCount;
  const gridStartX =
    entries.length === 1 ? innerX + (innerW - boxW) / 2 : innerX;

  entries.forEach(([cat, r], idx) => {
    const bx = gridStartX + idx * (boxW + colGap);
    const pg = cfg.pg[cat as Category] || 0;
    const noPg = isRankingOnly && pg === 0;
    const catPassed = r.s >= pg;
    const pct = r.m > 0 ? Math.min(1, r.s / r.m) : 0;
    const pgPct = r.m > 0 && pg > 0 ? Math.min(1, pg / r.m) : 0;

    ctx.fillStyle = '#F8FAFC';
    roundRect(ctx, bx, gridY, boxW, boxH, 24);
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.stroke();

    const bxPad = 28;
    // Top row: Category + status tag
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0F1E36';
    ctx.font = '800 26px "Outfit", system-ui, sans-serif';
    ctx.fillText(cat, bx + bxPad, gridY + 46);

    ctx.textAlign = 'right';
    ctx.fillStyle = noPg
      ? '#1D63ED'
      : catPassed
        ? '#059669'
        : '#E11D48';
    ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      noPg ? 'SKOR' : catPassed ? 'LOLOS' : `-${pg - r.s}`,
      bx + boxW - bxPad,
      gridY + 44,
    );

    // Big Score
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0F1E36';
    ctx.font = '800 46px "Outfit", system-ui, sans-serif';
    ctx.fillText(`${r.s}`, bx + bxPad, gridY + 114);
    const catScoreW = ctx.measureText(`${r.s}`).width;
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 22px "Outfit", system-ui, sans-serif';
    ctx.fillText(`/ ${r.m}`, bx + bxPad + catScoreW + 8, gridY + 114);

    // Progress bar with amber PG tick
    const barX = bx + bxPad;
    const barW = boxW - bxPad * 2;
    const barY = gridY + 144;
    const barH = 14;
    ctx.fillStyle = '#E2E8F0';
    roundRect(ctx, barX, barY, barW, barH, 7);
    ctx.fill();

    if (r.s > 0) {
      ctx.fillStyle = noPg
        ? '#1D63ED'
        : catPassed
          ? '#10B981'
          : '#F43F5E';
      roundRect(ctx, barX, barY, Math.max(barH, barW * pct), barH, 7);
      ctx.fill();
    }

    if (pg > 0 && pgPct > 0) {
      const markerX = barX + barW * pgPct;
      ctx.fillStyle = '#F59E0B';
      roundRect(ctx, markerX - 2, barY - 4, 4, barH + 8, 2);
      ctx.fill();
    }

    // Bottom meta line
    ctx.fillStyle = '#64748B';
    ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      noPg ? `Benar ${r.b}/${r.n}` : `PG ${pg} · Benar ${r.b}/${r.n}`,
      bx + bxPad,
      gridY + 194,
    );
  });

  // Footer band
  const footerY = pad + cardH - footerH;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(pad, footerY, cardW, footerH);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, footerY);
  ctx.lineTo(pad + cardW, footerY);
  ctx.stroke();

  const footerCenterY = footerY + footerH / 2;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 19px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Simulasi CAT CPNS', innerX, footerCenterY);

  // Right-to-left symmetrical credit with identical 20px icons
  const iconSize = 20;
  const iconTextGap = 8;
  const sepText = '·';
  const leftPart = 'by Alfian';
  const rightPart = 'Built with AI Studio';
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';

  const rightPartW = ctx.measureText(rightPart).width;
  const sepW = ctx.measureText(sepText).width;
  const leftPartW = ctx.measureText(leftPart).width;

  let cursorX = innerX + innerW;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748B';
  ctx.fillText(rightPart, cursorX, footerCenterY);
  cursorX -= rightPartW + iconTextGap;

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

  ctx.fillStyle = '#CBD5E1';
  ctx.fillText(sepText, cursorX, footerCenterY);
  cursorX -= sepW + 12;

  ctx.fillStyle = '#475569';
  ctx.fillText(leftPart, cursorX, footerCenterY);
  cursorX -= leftPartW + iconTextGap;

  if (alfianLogo) {
    ctx.drawImage(
      alfianLogo,
      cursorX - iconSize,
      footerCenterY - iconSize / 2,
      iconSize,
      iconSize,
    );
  }

  ctx.restore(); // end card clip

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
  const isRankingOnly = cfg.mode === 'SKB' && !hasPassingGrade;
  const statusTxt = isRankingOnly
    ? 'Simulasi SKB Selesai'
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
      const status =
        isRankingOnly && pg === 0
          ? 'Tanpa PG'
          : r.s >= pg
            ? 'Lolos'
            : `Kurang ${pg - r.s}`;
      return `- ${cat}: ${r.s}/${r.m} (PG ${pg || '-'} · ${status})`;
    }),
  ];
  return lines.join('\n');
}
