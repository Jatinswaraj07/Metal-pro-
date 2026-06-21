import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthContext";
import { Card, Button } from "../components/ui";

export default function BillListPage({ onOpen, onNew }) {
  const { workshop } = useAuth();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!workshop) return;
    load();
  }, [workshop]);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("bills")
      .select("*")
      .eq("workshop_id", workshop.id)
      .order("created_at", { ascending: false });
    setBills(data || []);
    setLoading(false);
  };

  return (
    <div className="pb-24">
      <div className="px-4 pt-5 pb-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-ink">Billing</h1>
          <p className="text-sm text-inkSoft">{bills.length} total</p>
        </div>
        <Button variant="accent" onClick={onNew}>+ New Bill</Button>
      </div>

      <div className="px-4 space-y-3">
        {loading && <p className="text-sm text-inkSoft text-center py-8">Loading…</p>}
        {!loading && bills.length === 0 && (
          <div className="text-center py-12">
            <p className="text-inkSoft mb-3">No bills yet.</p>
            <Button variant="primary" onClick={onNew}>Create the first bill</Button>
          </div>
        )}
        {bills.map((b) => (
          <Card key={b.id} className="p-4 cursor-pointer active:scale-[0.99] transition" onClick={() => onOpen(b.id)}>
            <div className="flex justify-between items-start mb-1">
              <h3 className="font-bold text-ink">{b.bill_no || "Draft bill"}</h3>
              <span className="font-mono font-bold text-primary-dark">₹{Number(b.total || 0).toFixed(2)}</span>
            </div>
            <p className="text-sm text-inkSoft mb-1">{b.party_name || "No party name"}</p>
            <p className="text-xs text-inkSoft">{b.bill_date}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
