import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthContext";
import { Card, SectionLabel, Button, Badge } from "../components/ui";

const PERMS = [
  { key: "calculator", label: "Calculator" },
  { key: "jobcard", label: "Job Cards" },
  { key: "billing", label: "Billing" },
];

export default function ManagePage() {
  const { workshop } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!workshop) return;
    load();
  }, [workshop]);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("members")
      .select("*")
      .eq("workshop_id", workshop.id)
      .order("created_at", { ascending: true });
    setMembers(data || []);
    setLoading(false);
  };

  const togglePerm = async (member, key) => {
    const next = { ...member.permissions, [key]: !member.permissions?.[key] };
    setMembers((prev) => prev.map((m) => (m.id === member.id ? { ...m, permissions: next } : m)));
    await supabase.from("members").update({ permissions: next }).eq("id", member.id);
  };

  const toggleActive = async (member) => {
    const next = !member.active;
    setMembers((prev) => prev.map((m) => (m.id === member.id ? { ...m, active: next } : m)));
    await supabase.from("members").update({ active: next }).eq("id", member.id);
  };

  const copyCode = () => {
    navigator.clipboard?.writeText(workshop.join_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="pb-24">
      <div className="px-4 pt-5 pb-3">
        <h1 className="text-xl font-extrabold text-ink">Manage Workshop</h1>
        <p className="text-sm text-inkSoft">{workshop?.name}</p>
      </div>

      <div className="px-4 mb-4">
        <Card className="p-4 bg-sage border-none">
          <SectionLabel>Workshop Code</SectionLabel>
          <p className="text-sm text-inkSoft mb-3">Share this code with workers so they can join.</p>
          <div className="flex items-center gap-3">
            <span className="font-mono text-2xl font-bold text-primary-dark tracking-wide">{workshop?.join_code}</span>
            <Button variant="outline" className="text-sm py-1.5 px-3" onClick={copyCode}>
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>
        </Card>
      </div>

      <div className="px-4">
        <SectionLabel>Team Members</SectionLabel>
        {loading && <p className="text-sm text-inkSoft py-6 text-center">Loading…</p>}
        <div className="space-y-3">
          {members.map((m) => (
            <Card key={m.id} className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-ink">{m.name}</h3>
                  <Badge tone="default">{m.role === "manager" ? "Manager" : "Worker"}</Badge>
                </div>
                {m.role !== "manager" && (
                  <button
                    onClick={() => toggleActive(m)}
                    className={`text-xs font-semibold px-2 py-1 rounded-full ${m.active ? "bg-red-50 text-danger" : "bg-sage text-primary-dark"}`}
                  >
                    {m.active ? "Deactivate" : "Activate"}
                  </button>
                )}
              </div>

              {m.role !== "manager" && (
                <div className="flex gap-2 flex-wrap mt-2">
                  {PERMS.map((p) => {
                    const on = !!m.permissions?.[p.key];
                    return (
                      <button
                        key={p.key}
                        onClick={() => togglePerm(m, p.key)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg border-2 transition ${
                          on
                            ? "bg-primary text-white border-primary"
                            : "bg-transparent text-inkSoft border-border"
                        }`}
                      >
                        {p.label} {on ? "✓" : ""}
                      </button>
                    );
                  })}
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
