/** Sağa bakan ince çizgi ok. */
export function Ok({ boy = 30, yon = "sag" }: { boy?: number; yon?: "sag" | "asagi" }) {
  return (
    <svg
      width={boy}
      height={12}
      viewBox="0 0 30 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ overflow: "visible", rotate: yon === "asagi" ? "90deg" : undefined }}
    >
      <path d="M1 6h27.4M23.2 1.2 28.6 6l-5.4 4.8" />
    </svg>
  );
}
