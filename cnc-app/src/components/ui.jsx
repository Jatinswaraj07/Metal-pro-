export function Card({ children, className = "" }) {
  return (
    <div className={`bg-panel rounded-card shadow-card border border-border/60 ${className}`}>
      {children}
    </div>
  );
}

export function SectionLabel({ children }) {
  return (
    <div className="text-xs font-bold uppercase tracking-wider text-primary/80 mb-2">
      {children}
    </div>
  );
}

export function Field({ label, children, hint }) {
  return (
    <label className="block mb-3">
      <span className="block text-[13px] font-semibold text-inkSoft mb-1">{label}</span>
      {children}
      {hint && <span className="block text-xs text-inkSoft/70 mt-1">{hint}</span>}
    </label>
  );
}

export function Input({ className = "", ...props }) {
  return (
    <input
      className={`w-full rounded-lg border border-border bg-paper px-3 py-2.5 text-[15px] text-ink placeholder:text-inkSoft/50 outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition ${className}`}
      {...props}
    />
  );
}

export function NumberStamp({ className = "", ...props }) {
  return (
    <input
      type="number"
      inputMode="decimal"
      className={`w-full rounded-lg border-2 border-border bg-paper px-3 py-2.5 font-mono text-[16px] font-semibold text-primary-dark placeholder:text-inkSoft/40 outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition ${className}`}
      {...props}
    />
  );
}

export function Select({ className = "", children, ...props }) {
  return (
    <select
      className={`w-full rounded-lg border border-border bg-paper px-3 py-2.5 text-[15px] text-ink outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

export function Button({ variant = "primary", className = "", children, ...props }) {
  const variants = {
    primary: "bg-primary text-white hover:bg-primary-dark active:bg-primary-dark",
    accent: "bg-accent text-white hover:bg-accent-dark active:bg-accent-dark",
    outline: "bg-transparent border-2 border-primary text-primary hover:bg-primary/5",
    ghost: "bg-sage text-primary-dark hover:bg-sageDark",
    danger: "bg-danger text-white hover:bg-danger/90",
  };
  return (
    <button
      className={`rounded-lg px-4 py-2.5 font-semibold text-[15px] transition disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({ children, tone = "default" }) {
  const tones = {
    default: "bg-sage text-primary-dark",
    open: "bg-amber-100 text-accent-dark",
    in_progress: "bg-blue-50 text-blue-700",
    completed: "bg-emerald-50 text-primary-dark",
    on_hold: "bg-red-50 text-danger",
  };
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone] || tones.default}`}>
      {children}
    </span>
  );
}
