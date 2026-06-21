import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui";
import PrintJobCard from "../components/PrintJobCard";
import PrintBill from "../components/PrintBill";

export default function PrintPage({ jobId, billId, onBack }) {
  const { workshop } = useAuth();
  const [job, setJob] = useState(null);
  const [jobItems, setJobItems] = useState([]);
  const [bill, setBill] = useState(null);
  const [billItems, setBillItems] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [printWhat, setPrintWhat] = useState(jobId && billId ? "both" : jobId ? "job" : "bill");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, [jobId, billId]);

  const load = async () => {
    setLoading(true);
    if (jobId) {
      const { data: j } = await supabase.from("job_cards").select("*").eq("id", jobId).single();
      const { data: ji } = await supabase.from("job_card_items").select("*").eq("job_card_id", jobId).order("sr_no");
      setJob(j);
      setJobItems(ji || []);
    }
    if (billId) {
      const { data: b } = await supabase.from("bills").select("*").eq("id", billId).single();
      const { data: bi } = await supabase.from("bill_items").select("*").eq("bill_id", billId);
      const { data: bp } = await supabase.from("bill_photos").select("*").eq("bill_id", billId);
      setBill(b);
      setBillItems(bi || []);
      setPhotos((bp || []).map((p) => ({ url: supabase.storage.from("bill-photos").getPublicUrl(p.storage_path).data.publicUrl })));
    }
    setLoading(false);
  };

  const doPrint = () => window.print();

  if (loading) return <div className="text-center py-16 text-inkSoft">Preparing print view…</div>;

  return (
    <div className="pb-24">
      <div className="px-4 pt-5 pb-3 flex items-center justify-between no-print">
        <button onClick={onBack} className="text-sm font-semibold text-primary">← Back</button>
        <div className="flex gap-2">
          {jobId && billId && (
            <select
              value={printWhat}
              onChange={(e) => setPrintWhat(e.target.value)}
              className="rounded-lg border border-border bg-paper px-2 py-1.5 text-sm"
            >
              <option value="job">Job Card only</option>
              <option value="bill">Billing only</option>
              <option value="both">Both together</option>
            </select>
          )}
          <Button variant="accent" className="text-sm py-1.5 px-3" onClick={doPrint}>Print</Button>
        </div>
      </div>

      <div className="space-y-6">
        {(printWhat === "job" || printWhat === "both") && job && (
          <PrintJobCard job={job} items={jobItems} workshopName={workshop?.name} />
        )}
        {(printWhat === "bill" || printWhat === "both") && bill && (
          <PrintBill bill={bill} items={billItems} photos={photos} workshopName={workshop?.name} />
        )}
      </div>
    </div>
  );
}
