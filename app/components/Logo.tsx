/** The installable app mark. One source so the sidebar, top bar and sign-in card never drift. */
export default function Logo({
  size = 32,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- one small local png, no layout shift
    <img
      src={size > 192 ? "/icon-512.png" : "/icon-192.png"}
      alt="TY.Next"
      width={size}
      height={size}
      className={`shrink-0 rounded-[22%] ${className}`}
    />
  );
}
