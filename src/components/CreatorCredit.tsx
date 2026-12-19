interface CreatorCreditProps {
  /** 'default' adapts to light/dark page surface; 'onBlue' is tuned for dark blue gradient cards */
  variant?: 'default' | 'onBlue';
  className?: string;
}

const ALFIAN_BLUE = './assets/aistudio/Alfian_Logo_Blue_691122fb.png';
const ALFIAN_WHITE = './assets/aistudio/Alfian_Logo_White_0537aa5d.png';
const AISTUDIO_BLUE = './assets/aistudio/AiStudio_Logo_Blue_5e341431.png';
const AISTUDIO_WHITE = './assets/aistudio/AiStudio_Logo_White_6e58b0b3.png';

export function CreatorCredit({
  variant = 'default',
  className = '',
}: CreatorCreditProps) {
  if (variant === 'onBlue') {
    return (
      <span
        className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium leading-none text-blue-100/85 ${className}`}
      >
        <span className="inline-flex items-center gap-1.5">
          <img
            src={ALFIAN_WHITE}
            alt="Logo Alfian"
            className="h-3.5 w-3.5 shrink-0 object-contain opacity-95"
          />
          <span>
            by <strong className="font-semibold text-white">Alfian</strong>
          </span>
        </span>
        <span aria-hidden="true" className="opacity-45">
          ·
        </span>
        <span className="inline-flex items-center gap-1.5">
          <img
            src={AISTUDIO_WHITE}
            alt="Logo Google AI Studio"
            className="h-3.5 w-3.5 shrink-0 object-contain opacity-95"
          />
          <span>Built with AI Studio</span>
        </span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] font-medium leading-none text-slate-500 dark:text-slate-400 ${className}`}
    >
      <span className="inline-flex items-center gap-1.5">
        <img
          src={ALFIAN_BLUE}
          alt="Logo Alfian"
          className="h-4 w-4 shrink-0 object-contain dark:hidden"
        />
        <img
          src={ALFIAN_WHITE}
          alt="Logo Alfian"
          className="hidden h-4 w-4 shrink-0 object-contain opacity-90 dark:block"
        />
        <span>
          by{' '}
          <strong className="font-semibold text-slate-700 dark:text-slate-200">
            Alfian
          </strong>
        </span>
      </span>
      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
        ·
      </span>
      <span className="inline-flex items-center gap-1.5">
        <img
          src={AISTUDIO_BLUE}
          alt="Logo Google AI Studio"
          className="h-4 w-4 shrink-0 object-contain dark:hidden"
        />
        <img
          src={AISTUDIO_WHITE}
          alt="Logo Google AI Studio"
          className="hidden h-4 w-4 shrink-0 object-contain opacity-90 dark:block"
        />
        <span>Built with Google AI Studio</span>
      </span>
    </span>
  );
}
