/** Logos officiels d'Apple et de Google Play, à n'utiliser que pour mener vers leurs boutiques d'applications. */
export const AppleIcon = ({ size = 24, className }: { size?: number; className?: string }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden className={className}>
    <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
  </svg>
);
export const GooglePlayIcon = ({ size = 24, className }: { size?: number; className?: string }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden className={className}>
    <mask id="gp-forme"><path d="M5.40 4.27 L18.72 12.00 L5.40 19.73Z" fill="#fff" stroke="#fff" strokeWidth="4" strokeLinejoin="round" /></mask>
    <g mask="url(#gp-forme)">
      <path fill="#4285F4" d="M11.8 12 0 .6v22.8z" />
      <path fill="#34A853" d="M11.8 12 0 .6V0h18l-.1 6.2z" />
      <path fill="#FBBC04" d="M11.8 12l6.1-5.8L24 0v24l-6.1-6.2z" />
      <path fill="#EA4335" d="M11.8 12l6.1 5.8.1 6.2H0v-.6z" />
    </g>
  </svg>
);
