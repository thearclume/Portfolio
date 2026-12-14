import logoUrl from "../assets/logo.svg";

/**
 * Site logo: the ink portrait, shown on a small paper-coloured chip so the
 * black ink stays readable on both the dark and the light theme.
 *
 * The artwork lives in `src/assets/logo.svg`. Replace that file (or point the
 * import at a PNG/JPG) to change the logo everywhere this mark is used. The
 * browser tab icon is a separate inline image in `index.html`.
 */
export function ArclumeMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 overflow-hidden rounded-[28%] bg-[#F4F3EF] ring-1 ring-black/[0.06] ${className}`}
    >
      <img
        src={logoUrl}
        alt=""
        draggable={false}
        className="block h-full w-full object-contain"
      />
    </span>
  );
}
