import { useAuth } from "../context/AuthContext";

export default function TopBar() {
  const { workshop, member, logout, isManager } = useAuth();
  return (
    <div className="no-print sticky top-0 z-30 bg-primary text-white px-4 py-2.5 flex items-center justify-between">
      <div>
        <div className="text-sm font-bold leading-tight">{workshop?.name}</div>
        <div className="text-[11px] text-white/70 leading-tight">
          {member?.name} · {isManager ? "Manager" : "Worker"}
        </div>
      </div>
      <button onClick={logout} className="text-xs font-semibold bg-white/15 px-3 py-1.5 rounded-lg hover:bg-white/25">
        Log out
      </button>
    </div>
  );
}
