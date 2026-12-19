import React, { Fragment, useMemo } from 'react';

interface RichContentProps {
  text?: string;
  className?: string;
  /** Render slightly tighter layout for option buttons and list previews */
  compact?: boolean;
}

/* -------------------------------------------------------------------------- */
/*  Safe SVG Reconstruction (Allowlist only — zero dangerouslySetInnerHTML)   */
/* -------------------------------------------------------------------------- */

const ALLOWED_SVG_TAGS = new Set([
  'svg',
  'g',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'path',
  'text',
  'tspan',
  'defs',
  'marker',
  'lineargradient',
  'radialgradient',
  'stop',
  'clippath',
  'pattern',
  'use',
]);

const SVG_TAG_CASE_MAP: Record<string, string> = {
  lineargradient: 'linearGradient',
  radialgradient: 'radialGradient',
  clippath: 'clipPath',
};

const SVG_ATTR_MAP: Record<string, string> = {
  viewbox: 'viewBox',
  preserveaspectratio: 'preserveAspectRatio',
  'fill-opacity': 'fillOpacity',
  'fill-rule': 'fillRule',
  'clip-rule': 'clipRule',
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'stroke-dasharray': 'strokeDasharray',
  'stroke-dashoffset': 'strokeDashoffset',
  'stroke-miterlimit': 'strokeMiterlimit',
  'stroke-opacity': 'strokeOpacity',
  'font-size': 'fontSize',
  'font-family': 'fontFamily',
  'font-weight': 'fontWeight',
  'font-style': 'fontStyle',
  'text-anchor': 'textAnchor',
  'dominant-baseline': 'dominantBaseline',
  'alignment-baseline': 'alignmentBaseline',
  'letter-spacing': 'letterSpacing',
  'marker-start': 'markerStart',
  'marker-mid': 'markerMid',
  'marker-end': 'markerEnd',
  'clip-path': 'clipPath',
  'stop-color': 'stopColor',
  'stop-opacity': 'stopOpacity',
  refx: 'refX',
  refy: 'refY',
  markerwidth: 'markerWidth',
  markerheight: 'markerHeight',
  markerunits: 'markerUnits',
  gradientunits: 'gradientUnits',
  gradienttransform: 'gradientTransform',
  patternunits: 'patternUnits',
  patterntransform: 'patternTransform',
  patterncontentunits: 'patternContentUnits',
  spreadmethod: 'spreadMethod',
  'xlink:href': 'xlinkHref',
  href: 'href',
};

const ALLOWED_SVG_ATTRS = new Set([
  'width',
  'height',
  'viewbox',
  'preserveaspectratio',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'fx',
  'fy',
  'd',
  'points',
  'fill',
  'fill-opacity',
  'fill-rule',
  'clip-rule',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-dasharray',
  'stroke-dashoffset',
  'stroke-miterlimit',
  'stroke-opacity',
  'opacity',
  'transform',
  'font-size',
  'font-family',
  'font-weight',
  'font-style',
  'text-anchor',
  'dominant-baseline',
  'alignment-baseline',
  'letter-spacing',
  'dx',
  'dy',
  'rotate',
  'marker-start',
  'marker-mid',
  'marker-end',
  'clip-path',
  'offset',
  'stop-color',
  'stop-opacity',
  'id',
  'refx',
  'refy',
  'markerwidth',
  'markerheight',
  'markerunits',
  'orient',
  'gradientunits',
  'gradienttransform',
  'patternunits',
  'patterntransform',
  'patterncontentunits',
  'spreadmethod',
  'href',
  'xlink:href',
]);

function isSafeSvgAttrValue(attrName: string, rawVal: string): boolean {
  const val = rawVal.trim();
  const lower = val.toLowerCase();

  // Never permit javascript:/data:/vbscript: or CSS expressions
  if (
    lower.includes('javascript:') ||
    lower.includes('vbscript:') ||
    lower.includes('data:') ||
    lower.includes('expression(')
  ) {
    return false;
  }

  // href / xlink:href must point strictly to an internal #id fragment
  if (attrName === 'href' || attrName === 'xlink:href') {
    return /^#[A-Za-z0-9_-]+$/.test(val);
  }

  // url(...) values (fill, stroke, clip-path, marker-*) must be local #id only
  if (lower.includes('url(')) {
    const matches = val.match(/url\([^)]*\)/gi) || [];
    return matches.every((m) => /^url\(\s*['"]?#[A-Za-z0-9_-]+['"]?\s*\)$/i.test(m));
  }

  return true;
}

function domNodeToReact(node: Node, key: string): React.ReactNode {
  if (node.nodeType === 3) {
    return node.textContent;
  }
  if (node.nodeType !== 1) return null;

  const el = node as Element;
  const rawTag = el.tagName.toLowerCase().replace(/^svg:/, '');
  if (!ALLOWED_SVG_TAGS.has(rawTag)) return null;

  const reactTag = SVG_TAG_CASE_MAP[rawTag] || rawTag;
  const props: Record<string, string | number> = { key };

  for (let i = 0; i < el.attributes.length; i++) {
    const attr = el.attributes[i];
    const lowerName = attr.name.toLowerCase();

    if (lowerName.startsWith('on') || lowerName === 'xmlns' || lowerName === 'xmlns:xlink' || lowerName === 'style') {
      continue;
    }
    if (!ALLOWED_SVG_ATTRS.has(lowerName)) continue;
    if (!isSafeSvgAttrValue(lowerName, attr.value)) continue;

    const reactProp = SVG_ATTR_MAP[lowerName] || lowerName;
    props[reactProp] = attr.value;
  }

  // Ensure root <svg> scales responsively inside mobile & option cards
  if (rawTag === 'svg') {
    const w = typeof props.width === 'string' ? parseFloat(props.width) : undefined;
    const h = typeof props.height === 'string' ? parseFloat(props.height) : undefined;
    if (!props.viewBox && w && h && Number.isFinite(w) && Number.isFinite(h)) {
      props.viewBox = `0 0 ${w} ${h}`;
    }
    props.className = 'h-auto max-w-full block';
  }

  const children: React.ReactNode[] = [];
  for (let i = 0; i < el.childNodes.length; i++) {
    const child = domNodeToReact(el.childNodes[i], `${key}-${i}`);
    if (child !== null && child !== undefined && child !== '') {
      children.push(child);
    }
  }

  return React.createElement(reactTag, props, ...children);
}

function SafeSvg({ markup, compact }: { markup: string; compact?: boolean }) {
  const rendered = useMemo(() => {
    if (typeof DOMParser === 'undefined') return null;

    // Normalize Google Docs smart/curly quotes so XML parsing succeeds reliably
    let safeSrc = markup
      .trim()
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2018\u2019]/g, "'");
    if (!/xmlns\s*=/i.test(safeSrc)) {
      safeSrc = safeSrc.replace(/^<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(safeSrc, 'image/svg+xml');
    if (doc.querySelector('parsererror')) return null;

    const root = doc.documentElement;
    if (!root || root.tagName.toLowerCase() !== 'svg') return null;

    return domNodeToReact(root, 'svg-root');
  }, [markup]);

  if (!rendered) {
    return (
      <span className="inline-block rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-[11px] text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
        [Gambar SVG tidak valid]
      </span>
    );
  }

  return (
    <span
      className={`inline-flex max-w-full items-center overflow-x-auto rounded-xl border border-slate-200/90 bg-white shadow-2xs ${
        compact ? 'my-0.5 p-1.5' : 'my-2.5 p-3'
      }`}
    >
      {rendered}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Safe Inline Math / LaTeX Renderer (Pure React JSX)                        */
/* -------------------------------------------------------------------------- */

const LATEX_SYMBOLS: Record<string, string> = {
  times: '×',
  div: '÷',
  cdot: '·',
  pm: '±',
  mp: '∓',
  le: '≤',
  leq: '≤',
  ge: '≥',
  geq: '≥',
  ne: '≠',
  neq: '≠',
  approx: '≈',
  equiv: '≡',
  sim: '∼',
  propto: '∝',
  pi: 'π',
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  Delta: 'Δ',
  theta: 'θ',
  lambda: 'λ',
  mu: 'μ',
  sigma: 'σ',
  Sigma: '∑',
  sum: '∑',
  prod: '∏',
  int: '∫',
  infty: '∞',
  circ: '°',
  degree: '°',
  to: '→',
  rightarrow: '→',
  leftarrow: '←',
  leftrightarrow: '↔',
  Rightarrow: '⇒',
  Leftarrow: '⇐',
  Leftrightarrow: '⇔',
  implies: '⇒',
  iff: '⇔',
  therefore: '∴',
  because: '∵',
  in: '∈',
  notin: '∉',
  subset: '⊂',
  subseteq: '⊆',
  cup: '∪',
  cap: '∩',
  emptyset: '∅',
  forall: '∀',
  exists: '∃',
  angle: '∠',
  triangle: '△',
  perp: '⊥',
  parallel: '∥',
  dots: '…',
  ldots: '…',
  cdots: '…',
  quad: '\u2003',
  qquad: '\u2003\u2003',
};

function readGroup(src: string, start: number): { content: string; next: number } {
  let i = start;
  while (i < src.length && src[i] === ' ') i++;
  if (i >= src.length) return { content: '', next: i };

  if (src[i] === '{') {
    let depth = 0;
    const innerStart = i + 1;
    while (i < src.length) {
      if (src[i] === '\\' && i + 1 < src.length) {
        i += 2;
        continue;
      }
      if (src[i] === '{') depth++;
      else if (src[i] === '}') {
        depth--;
        if (depth === 0) {
          return { content: src.slice(innerStart, i), next: i + 1 };
        }
      }
      i++;
    }
    return { content: src.slice(innerStart), next: src.length };
  }

  if (src[i] === '\\') {
    const m = src.slice(i + 1).match(/^[a-zA-Z]+|./);
    const token = m ? '\\' + m[0] : '\\';
    return { content: token, next: i + token.length };
  }

  return { content: src[i], next: i + 1 };
}

function readBracketGroup(src: string, start: number): { content: string; next: number } | null {
  let i = start;
  while (i < src.length && src[i] === ' ') i++;
  if (src[i] !== '[') return null;
  const end = src.indexOf(']', i + 1);
  if (end === -1) return null;
  return { content: src.slice(i + 1, end), next: end + 1 };
}

function parseMathToReact(raw: string, keyPrefix: string): React.ReactNode[] {
  // Normalize double-escaped commands (e.g. \\frac -> \frac) while preserving line breaks
  const src = raw.replace(/\\\\([a-zA-Z%])/g, '\\$1');
  const out: React.ReactNode[] = [];
  let i = 0;
  let buf = '';
  let idx = 0;

  const flush = () => {
    if (buf) {
      out.push(<Fragment key={`${keyPrefix}-t-${idx++}`}>{buf}</Fragment>);
      buf = '';
    }
  };

  while (i < src.length) {
    const ch = src[i];

    // Escaped sequences & LaTeX commands
    if (ch === '\\') {
      if (i + 1 >= src.length) {
        i++;
        continue;
      }
      const next = src[i + 1];

      // Line break \\
      if (next === '\\') {
        flush();
        out.push(<br key={`${keyPrefix}-br-${idx++}`} />);
        i += 2;
        continue;
      }

      // Single-character escapes
      if (['%', '$', '{', '}', '&', '_', '#'].includes(next)) {
        buf += next;
        i += 2;
        continue;
      }
      if ([',', ';', ':'].includes(next)) {
        buf += '\u2009';
        i += 2;
        continue;
      }
      if (next === '!') {
        i += 2;
        continue;
      }
      if (next === ' ') {
        buf += ' ';
        i += 2;
        continue;
      }

      // Word command
      const cmdMatch = src.slice(i + 1).match(/^[a-zA-Z]+/);
      if (!cmdMatch) {
        buf += next;
        i += 2;
        continue;
      }
      const cmd = cmdMatch[0];
      i += 1 + cmd.length;

      if (cmd === 'left' || cmd === 'right' || cmd === 'big' || cmd === 'Big' || cmd === 'bigg' || cmd === 'Bigg') {
        if (src[i] === '.') i++;
        continue;
      }

      if (cmd === 'frac' || cmd === 'dfrac' || cmd === 'tfrac') {
        flush();
        const num = readGroup(src, i);
        const den = readGroup(src, num.next);
        i = den.next;
        out.push(
          <span
            key={`${keyPrefix}-f-${idx++}`}
            className="mx-1 inline-flex flex-col items-center align-middle leading-none"
          >
            <span className="border-b border-current px-1 pb-0.5 text-[0.82em] leading-tight">
              {parseMathToReact(num.content, `${keyPrefix}-fn-${idx}`)}
            </span>
            <span className="px-1 pt-0.5 text-[0.82em] leading-tight">
              {parseMathToReact(den.content, `${keyPrefix}-fd-${idx}`)}
            </span>
          </span>,
        );
        continue;
      }

      if (cmd === 'binom') {
        flush();
        const top = readGroup(src, i);
        const bot = readGroup(src, top.next);
        i = bot.next;
        out.push(
          <span
            key={`${keyPrefix}-bn-${idx++}`}
            className="mx-0.5 inline-flex items-center align-middle"
          >
            <span className="text-[1.4em] font-light leading-none">(</span>
            <span className="inline-flex flex-col items-center px-0.5 text-[0.78em] leading-tight">
              <span>{parseMathToReact(top.content, `${keyPrefix}-bt-${idx}`)}</span>
              <span>{parseMathToReact(bot.content, `${keyPrefix}-bb-${idx}`)}</span>
            </span>
            <span className="text-[1.4em] font-light leading-none">)</span>
          </span>,
        );
        continue;
      }

      if (cmd === 'sqrt') {
        flush();
        const opt = readBracketGroup(src, i);
        const afterOpt = opt ? opt.next : i;
        const rad = readGroup(src, afterOpt);
        i = rad.next;
        out.push(
          <span key={`${keyPrefix}-sq-${idx++}`} className="mx-0.5 inline-flex items-stretch align-middle">
            {opt && (
              <sup className="-mr-1 mt-0.5 text-[0.65em] leading-none">
                {parseMathToReact(opt.content, `${keyPrefix}-sqn-${idx}`)}
              </sup>
            )}
            <span className="select-none pr-0.5 text-[1.05em] leading-none">√</span>
            <span className="border-t border-current px-0.5 leading-tight">
              {parseMathToReact(rad.content, `${keyPrefix}-sqr-${idx}`)}
            </span>
          </span>,
        );
        continue;
      }

      if (cmd === 'overline' || cmd === 'bar') {
        flush();
        const grp = readGroup(src, i);
        i = grp.next;
        out.push(
          <span key={`${keyPrefix}-ov-${idx++}`} className="border-t border-current px-0.5">
            {parseMathToReact(grp.content, `${keyPrefix}-ovg-${idx}`)}
          </span>,
        );
        continue;
      }

      if (cmd === 'text' || cmd === 'mathrm' || cmd === 'operatorname' || cmd === 'textrm') {
        flush();
        const grp = readGroup(src, i);
        i = grp.next;
        out.push(
          <span key={`${keyPrefix}-tx-${idx++}`} className="font-sans not-italic">
            {grp.content}
          </span>,
        );
        continue;
      }

      if (cmd === 'mathbf' || cmd === 'textbf' || cmd === 'boldsymbol') {
        flush();
        const grp = readGroup(src, i);
        i = grp.next;
        out.push(
          <strong key={`${keyPrefix}-bf-${idx++}`} className="font-bold">
            {parseMathToReact(grp.content, `${keyPrefix}-bfg-${idx}`)}
          </strong>,
        );
        continue;
      }

      if (LATEX_SYMBOLS[cmd]) {
        buf += LATEX_SYMBOLS[cmd];
        continue;
      }

      // Unknown command fallback: display command name cleanly without backslash
      buf += cmd;
      continue;
    }

    // Superscript ^
    if (ch === '^') {
      flush();
      const grp = readGroup(src, i + 1);
      i = grp.next;
      out.push(
        <sup key={`${keyPrefix}-sup-${idx++}`} className="ml-[0.05em] text-[0.75em] leading-none">
          {parseMathToReact(grp.content, `${keyPrefix}-sp-${idx}`)}
        </sup>,
      );
      continue;
    }

    // Subscript _
    if (ch === '_') {
      flush();
      const grp = readGroup(src, i + 1);
      i = grp.next;
      out.push(
        <sub key={`${keyPrefix}-sub-${idx++}`} className="ml-[0.05em] text-[0.75em] leading-none">
          {parseMathToReact(grp.content, `${keyPrefix}-sb-${idx}`)}
        </sub>,
      );
      continue;
    }

    // Grouping braces outside commands
    if (ch === '{') {
      flush();
      const grp = readGroup(src, i);
      i = grp.next;
      out.push(...parseMathToReact(grp.content, `${keyPrefix}-g-${idx++}`));
      continue;
    }
    if (ch === '}') {
      i++;
      continue;
    }

    // Convert ASCII hyphen between math tokens into proper minus sign
    if (ch === '-' && (src[i - 1] === ' ' || src[i + 1] === ' ' || i === 0)) {
      buf += '−';
      i++;
      continue;
    }

    buf += ch;
    i++;
  }

  flush();
  return out;
}

/* -------------------------------------------------------------------------- */
/*  Segmenter: SVG, <br>, $$...$$, $...$, and plain text                      */
/* -------------------------------------------------------------------------- */

type Segment =
  | { type: 'text'; value: string }
  | { type: 'br' }
  | { type: 'svg'; value: string }
  | { type: 'math'; value: string; display: boolean };

function tokenizeRichText(input: string): Segment[] {
  const segments: Segment[] = [];
  // Matches: <svg ...>...</svg> (case-insensitive, multiline), <br/?>, $$...$$, or inline $...$
  const pattern =
    /(<svg\b[\s\S]*?<\/svg>)|(<br\s*\/?>)|(\$\$[\s\S]+?\$\$)|(\$(?!\s)(?:\\.|[^$\n])+?(?<!\s)\$)/gi;

  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(input)) !== null) {
    if (match.index > lastIdx) {
      segments.push({ type: 'text', value: input.slice(lastIdx, match.index) });
    }

    if (match[1]) {
      segments.push({ type: 'svg', value: match[1] });
    } else if (match[2]) {
      segments.push({ type: 'br' });
    } else if (match[3]) {
      segments.push({
        type: 'math',
        value: match[3].slice(2, -2).trim(),
        display: true,
      });
    } else if (match[4]) {
      const inner = match[4].slice(1, -1);
      // Avoid hijacking simple currency like "$10 dan $20"
      const looksLikeCurrency = /^\d+(?:[.,]\d+)?$/.test(inner.trim());
      if (looksLikeCurrency) {
        segments.push({ type: 'text', value: match[4] });
      } else {
        segments.push({ type: 'math', value: inner, display: false });
      }
    }

    lastIdx = pattern.lastIndex;
  }

  if (lastIdx < input.length) {
    segments.push({ type: 'text', value: input.slice(lastIdx) });
  }

  return segments;
}

export function RichContent({ text, className, compact = false }: RichContentProps) {
  const segments = useMemo(() => (text ? tokenizeRichText(text) : []), [text]);

  if (!text) return null;

  return (
    <span className={className}>
      {segments.map((seg, i) => {
        if (seg.type === 'svg') {
          return <SafeSvg key={i} markup={seg.value} compact={compact} />;
        }
        if (seg.type === 'br') {
          return <br key={i} />;
        }
        if (seg.type === 'math') {
          if (seg.display) {
            return (
              <span
                key={i}
                className="my-2 block overflow-x-auto rounded-lg bg-slate-100/80 px-3 py-2 text-center font-serif text-[1.05em] text-[#0F1E36] dark:bg-slate-800/70 dark:text-slate-100"
              >
                {parseMathToReact(seg.value, `dm-${i}`)}
              </span>
            );
          }
          return (
            <span
              key={i}
              className="mx-[0.06em] inline-block align-baseline font-serif text-[1.04em] font-medium"
            >
              {parseMathToReact(seg.value, `im-${i}`)}
            </span>
          );
        }
        return <Fragment key={i}>{seg.value}</Fragment>;
      })}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Plain-text preview helper for numbered bank list & detection badges       */
/* -------------------------------------------------------------------------- */

export function analyzeRichText(text: string): {
  preview: string;
  hasSvg: boolean;
  hasMath: boolean;
} {
  const hasSvg = /<svg\b[\s\S]*?<\/svg>/i.test(text);
  const hasMath =
    /\$\$[\s\S]+?\$\$/.test(text) ||
    /\$(?!\s)(?:\\.|[^$\n])+?(?<!\s)\$/.test(text);

  let preview = text
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' [Gambar SVG] ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/\$\$([\s\S]+?)\$\$/g, '$1')
    .replace(/\$(?!\s)((?:\\.|[^$\n])+?)(?<!\s)\$/g, '$1')
    .replace(/\\\\([a-zA-Z%])/g, '\\$1')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1/$2)')
    .replace(/\\dfrac\{([^}]*)\}\{([^}]*)\}/g, '($1/$2)')
    .replace(/\\sqrt\{([^}]*)\}/g, '√($1)')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\mathrm\{([^}]*)\}/g, '$1')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\cdot/g, '·')
    .replace(/\\pm/g, '±')
    .replace(/\\pi/g, 'π')
    .replace(/\\leq?/g, '≤')
    .replace(/\\geq?/g, '≥')
    .replace(/\\neq?/g, '≠')
    .replace(/\\%/g, '%')
    .replace(/\\left|\\right/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (preview.length > 160) {
    preview = preview.slice(0, 157).trimEnd() + '…';
  }

  return { preview, hasSvg, hasMath };
}
