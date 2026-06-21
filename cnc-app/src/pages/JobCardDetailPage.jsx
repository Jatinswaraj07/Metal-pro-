import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthContext";
import { Card, SectionLabel, Field, Input, Select, NumberStamp, Button } from "../components/ui";
import ExtraFields from "../components/ExtraFields";

const emptyJob = {
  page_no: "",
  party_name: "",
  job_name: "",
  start_date: "",
  end_date: "",
  start_time: "",
  end_time: "",
  machine_name: "",
  operators_name: "",
  program_no: "",
  raw_material_size_x: "",
  raw_material_size_y: "",
  final_material_size_x: "",
  final_material_size_y: "",
  material_wt: "",
  run_time_hours: "",
  run_time_minutes: "",
  qty: "",
  delivery_date: "",
  note: "",
  status: "open",
  extra_fields: [],
};

export default function JobCardDetailPage({ jobId, onBack, onPrint }) {
  const { workshop, member } = useAuth();
  const [job, setJob] = useState(jobId ? null : { ...emptyJob });
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(!!jobId);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (jobId) load();
  }, [jobId]);

  const load = async () => {
    setLoading(true);
    const { data: jobData } = await supabase.from("job_cards").select("*").eq("id", jobId).single();
    const { data: itemData } = await supabase
      .from("job_card_items")
      .select("*")
      .eq("job_card_id", jobId)
      .order("sr_no", { ascending: true });
    setJob(jobData);
    setItems(itemData || []);
    setLoading(false);
  };

  const setField = (key, value) => setJob((prev) => ({ ...prev, [key]: value }));

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { sr_no: prev.length + 1, operation: "", description: "", qty: "", remarks: "", _new: true, _key: Date.now() },
    ]);
  };

  const updateItem = (idx, key, value) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [key]: value } : it)));
  };

  const removeItem = (idx) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { ...job, created_by: job.created_by || member?.id, workshop_id: workshop.id };
      delete payload.id;
      let savedId = jobId;

      if (jobId) {
        await supabase.from("job_cards").update(payload).eq("id", jobId);
      } else {
        const { data, error } = await supabase.from("job_cards").insert(payload).select().single();
        if (error) throw error;
        savedId = data.id;
        setJob(data);
      }

      await supabase.from("job_card_items").delete().eq("job_card_id", savedId);
      const itemsToInsert = items
        .filter((it) => it.operation || it.description || it.qty || it.remarks)
        .map((it, idx) => ({
          job_card_id: savedId,
          sr_no: idx + 1,
          operation: it.operation,
          description: it.description,
          qty: it.qty || null,
          remarks: it.remarks,
        }));
      if (itemsToInsert.length) {
        await supabase.from("job_card_items").insert(itemsToInsert);
      }

      onBack(savedId);
    } catch (err) {
      alert("Could not save: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !job) {
    return <div className="text-center py-16 text-inkSoft">Loading job card…</div>;
  }

  return (
    <div className="pb-28">
      <div className="px-4 pt-5 pb-3 flex items-center justify-between no-print">
        <button onClick={() => onBack()} className="text-sm font-semibold text-primary">← Back</button>
        {jobId && <Button variant="outline" className="text-sm py-1.5 px-3" onClick={() => onPrint(jobId)}>Print</Button>}
      </div>

      <div className="px-4">
        <Card className="p-4 mb-4 border-2 border-primary/20">
          <div className="flex justify-between items-center mb-1">
            <h1 className="text-lg font-extrabold text-primary-dark uppercase tracking-wide">Job Card</h1>
            <Input
              className="w-28 text-right text-sm py-1"
              placeholder="Page No."
              value={job.page_no || ""}
              onChange={(e) => setField("page_no", e.target.value)}
            />
          </div>
          <Select value={job.status} onChange={(e) => setField("status", e.target.value)} className="mt-2">
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="on_hold">On Hold</option>
          </Select>
        </Card>

        <Card className="p-4 mb-4">
          <SectionLabel>Party & Job</SectionLabel>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Party Name"><Input value={job.party_name || ""} onChange={(e) => setField("party_name", e.target.value)} /></Field>
            <Field label="Job Name"><Input value={job.job_name || ""} onChange={(e) => setField("job_name", e.target.value)} /></Field>
          </div>
        </Card>

        <Card className="p-4 mb-4">
          <SectionLabel>Schedule</SectionLabel>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Start Date"><Input type="date" value={job.start_date || ""} onChange={(e) => setField("start_date", e.target.value)} /></Field>
            <Field label="End Date"><Input type="date" value={job.end_date || ""} onChange={(e) => setField("end_date", e.target.value)} /></Field>
            <Field label="Start Time"><Input type="time" value={job.start_time || ""} onChange={(e) => setField("start_time", e.target.value)} /></Field>
            <Field label="End Time"><Input type="time" value={job.end_time || ""} onChange={(e) => setField("end_time", e.target.value)} /></Field>
            <Field label="Delivery Date"><Input type="date" value={job.delivery_date || ""} onChange={(e) => setField("delivery_date", e.target.value)} /></Field>
          </div>
        </Card>

        <Card className="p-4 mb-4">
          <SectionLabel>Machine & Operator</SectionLabel>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Machine Name"><Input value={job.machine_name || ""} onChange={(e) => setField("machine_name", e.target.value)} /></Field>
            <Field label="Operator's Name"><Input value={job.operators_name || ""} onChange={(e) => setField("operators_name", e.target.value)} /></Field>
            <Field label="Program No."><Input value={job.program_no || ""} onChange={(e) => setField("program_no", e.target.value)} /></Field>
            <Field label="Qty."><NumberStamp value={job.qty || ""} onChange={(e) => setField("qty", e.target.value)} /></Field>
          </div>
        </Card>

        <Card className="p-4 mb-4">
          <SectionLabel>Material</SectionLabel>
          <Field label="Raw Material Size (mm)">
            <div className="flex items-center gap-2">
              <NumberStamp value={job.raw_material_size_x || ""} onChange={(e) => setField("raw_material_size_x", e.target.value)} placeholder="X" />
              <span className="text-inkSoft font-bold">×</span>
              <NumberStamp value={job.raw_material_size_y || ""} onChange={(e) => setField("raw_material_size_y", e.target.value)} placeholder="X" />
            </div>
          </Field>
          <Field label="Final Material Size (mm)">
            <div className="flex items-center gap-2">
              <NumberStamp value={job.final_material_size_x || ""} onChange={(e) => setField("final_material_size_x", e.target.value)} placeholder="X" />
              <span className="text-inkSoft font-bold">×</span>
              <NumberStamp value={job.final_material_size_y || ""} onChange={(e) => setField("final_material_size_y", e.target.value)} placeholder="X" />
            </div>
          </Field>
          <Field label="Material Weight (kg)"><NumberStamp value={job.material_wt || ""} onChange={(e) => setField("material_wt", e.target.value)} /></Field>
          <Field label="Run Time">
            <div className="flex items-center gap-2">
              <NumberStamp value={job.run_time_hours || ""} onChange={(e) => setField("run_time_hours", e.target.value)} placeholder="Hours" />
              <NumberStamp value={job.run_time_minutes || ""} onChange={(e) => setField("run_time_minutes", e.target.value)} placeholder="Minutes" />
            </div>
          </Field>
        </Card>

        <Card className="p-4 mb-4">
          <SectionLabel>Note</SectionLabel>
          <Input value={job.note || ""} onChange={(e) => setField("note", e.target.value)} placeholder="Any note about this job…" />
        </Card>

        <Card className="p-4 mb-4">
          <SectionLabel>Operations / Line Items</SectionLabel>
          <div className="space-y-2">
            {items.map((it, idx) => (
              <div key={it._key || it.id} className="bg-paper rounded-lg p-3 border border-border">
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <Input placeholder="Operation (e.g. Drilling)" value={it.operation || ""} onChange={(e) => updateItem(idx, "operation", e.target.value)} className="text-sm py-2" />
                  <NumberStamp placeholder="Qty" value={it.qty || ""} onChange={(e) => updateItem(idx, "qty", e.target.value)} className="text-sm py-2" />
                </div>
                <Input placeholder="Description" value={it.description || ""} onChange={(e) => updateItem(idx, "description", e.target.value)} className="text-sm py-2 mb-2" />
                <div className="flex gap-2">
                  <Input placeholder="Remarks" value={it.remarks || ""} onChange={(e) => updateItem(idx, "remarks", e.target.value)} className="text-sm py-2 flex-1" />
                  <button onClick={() => removeItem(idx)} className="no-print text-danger text-sm font-semibold px-2">✕</button>
                </div>
              </div>
            ))}
          </div>
          <button onClick={addItem} className="no-print text-sm font-semibold text-primary mt-3">+ Add operation row</button>
        </Card>

        <Card className="p-4 mb-4">
          <SectionLabel>Extra Points</SectionLabel>
          <ExtraFields
            extraFields={job.extra_fields || []}
            onChange={(arr) => setField("extra_fields", arr)}
          />
        </Card>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-paper border-t border-border p-4 no-print">
        <Button variant="primary" className="w-full" onClick={handleSave} disabled={saving}>
          {saving ? "Saving…" : "Save Job Card"}
        </Button>
      </div>
    </div>
  );
}
