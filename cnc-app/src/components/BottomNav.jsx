const TABS = [
  { id: "calculator", label: "Calculator", icon: "⌬", permKey: "calculator" },
  { id: "jobcards", label: "Job Cards", icon: "▤", permKey: "jobcard" },
  { id: "billing", label: "Billing", icon: "₹", permKey: "billing" },
  { id: "manage", label: "Manage", icon: "⚙", managerOnly: true },
];

export default function BottomNav({ active, onChange, permissions, isManager }) {
  const visibleTabs = TABS.filter((t) => {
    if (t.managerOnly) return isManager;
    if (isManager) return true;
    return permissions?.[t.permKey];
  });

  return (
    <nav className="no-print fixed bottom-0 left-0 right-0 bg-panel border-t border-border z-40">
      <div className="flex max-w-md mx-auto">
        {visibleTabs.map((t) => (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 transition ${
              active === t.id ? "text-primary" : "text-inkSoft/60"
            }`}
          >
            <span className="text-xl">{t.icon}</span>
            <span className="text-[11px] font-semibold">{t.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
