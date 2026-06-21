import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthContext";
import { Card, Button, Badge } from "../components/ui";

const STATUS_LABEL = {
  open: "Open",
  in_progress: "In Progress",
  completed: "Completed",
  on_hold: "On Hold",
};

export default function JobCardListPage({ onOpen, onNew }) {
  const { workshop } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!workshop) return;
    load();
  }, [workshop]);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("job_cards")
      .select("*")
      .eq("workshop_id", workshop.id)
      .order("created_at", { ascending: false });
    setJobs(data || []);
    setLoading(false);
  };

  return (
    <div className="pb-24">
      <div className="px-4 pt-5 pb-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-ink">Job Cards</h1>
          <p className="text-sm text-inkSoft">{jobs.length} total</p>
        </div>
        <Button variant="accent" onClick={onNew}>+ New</Button>
      </div>

      <div className="px-4 space-y-3">
        {loading && <p className="text-sm text-inkSoft text-center py-8">Loading…</p>}
        {!loading && jobs.length === 0 && (
          <div className="text-center py-12">
            <p className="text-inkSoft mb-3">No job cards yet.</p>
            <Button variant="primary" onClick={onNew}>Create the first job card</Button>
          </div>
        )}
        {jobs.map((j) => (
          <Card key={j.id} className="p-4 cursor-pointer active:scale-[0.99] transition" onClick={() => onOpen(j.id)}>
            <div className="flex justify-between items-start mb-1">
              <h3 className="font-bold text-ink">{j.job_name || "Untitled job"}</h3>
              <Badge tone={j.status}>{STATUS_LABEL[j.status]}</Badge>
            </div>
            <p className="text-sm text-inkSoft mb-2">{j.party_name || "No party name"}</p>
            <div className="flex justify-between text-xs text-inkSoft">
              <span>{j.machine_name ? `Machine: ${j.machine_name}` : ""}</span>
              <span>{j.delivery_date ? `Due: ${j.delivery_date}` : ""}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
