import { useEffect, useState, useMemo } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthContext";
import { Card, SectionLabel, Field, Input, NumberStamp, Button } from "../components/ui";
import ExtraFields from "../components/ExtraFields";

const emptyBill = {
  bill_no: "",
  bill_date: new Date().toISOString().slice(0, 10),
  party_name: "",
  party_address: "",
  party_gstin: "",
  tax_percent: 0,
  discount: 0,
  notes: "",
  extra_fields: [],
};

export default function BillDetailPage({ billId, onBack, onPrint }) {
  const { workshop, member } = useAuth();
  const [bill, setBill] = useState(billId ? null : { ...emptyBill });
  const [items, setItems] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(!!billId);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (billId) load();
  }, [billId]);

  const load = async () => {
    setLoading(true);
    const { data: billData } = await supabase.from("bills").select("*").eq("id", billId).single();
    const { data: itemData } = await supabase.from("bill_items").select("*").eq("bill_id", billId);
    const { data: photoData } = await supabase.from("bill_photos").select("*").eq("bill_id", billId);
    setBill(billData);
    setItems(itemData || []);
    setPhotos(
      (photoData || []).map((p) => ({
        ...p,
        url: supabase.storage.from("bill-photos").getPublicUrl(p.storage_path).data.publicUrl,
      }))
    );
    setLoading(false);
  };

  const setField = (key, value) => setBill((prev) => ({ ...prev, [key]: value }));

  const addItem = () => {
    setItems((prev) => [...prev, { description: "", qty: 1, rate: 0, _key: Date.now() }]);
  };
  const updateItem = (idx, key, value) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [key]: value } : it)));
  };
  const removeItem = (idx) => setItems((prev) => prev.filter((_, i) => i !== idx));

  const subtotal = useMemo(
    () => items.reduce((sum, it) => sum + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0),
    [items]
  );
  const taxAmount = useMemo(() => (subtotal * (Number(bill?.tax_percent) || 0)) / 100, [subtotal, bill]);
  const total = useMemo(
    () => subtotal + taxAmount - (Number(bill?.discount) || 0),
    [subtotal, taxAmount, bill]
  );

  const handlePhotoSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (photos.length + files.length > 5) {
      alert("Maximum 5 photos allowed per bill.");
      return;
    }
    const newPhotos = files.map((file) => ({ file, url: URL.createObjectURL(file), _new: true, _key: Date.now() + Math.random() }));
    setPhotos((prev) => [...prev, ...newPhotos]);
  };

  const removePhoto = (idx) => setPhotos((prev) => prev.filter((_, i) => i !== idx));

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        ...bill,
        created_by: bill.created_by || member?.id,
        workshop_id: workshop.id,
        subtotal,
        tax_amount: taxAmount,
        total,
      };
      delete payload.id;
      let savedId = billId;

      if (billId) {
        await supabase.from("bills").update(payload).eq("id", billId);
      } else {
        const { data, error } = await supabase.from("bills").insert(payload).select().single();
        if (error) throw error;
        savedId = data.id;
        setBill(data);
      }

      await supabase.from("bill_items").delete().eq("bill_id", savedId);
      const itemsToInsert = items
        .filter((it) => it.description || it.qty || it.rate)
        .map((it) => ({
          bill_id: savedId,
          description: it.description,
          shape: it.shape || null,
          metal: it.metal || null,
          weight_kg: it.weight_kg || null,
          qty: it.qty || 1,
          rate: it.rate || 0,
          amount: (Number(it.qty) || 0) * (Number(it.rate) || 0),
        }));
      if (itemsToInsert.length) await supabase.from("bill_items").insert(itemsToInsert);

      setUploading(true);
      for (const p of photos) {
        if (p._new && p.file) {
          const ext = p.file.name.split(".").pop();
          const path = `${savedId}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
          const { error: upErr } = await supabase.storage.from("bill-photos").upload(path, p.file);
          if (!upErr) {
            await supabase.from("bill_photos").insert({ bill_id: savedId, storage_path: path });
          }
        }
      }
      setUploading(false);

      onBack(savedId);
    } catch (err) {
      alert("Could not save: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !bill) {
    return <div className="text-center py-16 text-inkSoft">Loading bill…</div>;
  }

  return (
    <div className="pb-28">
      <div className="px-4 pt-5 pb-3 flex items-center justify-between no-print">
        <button onClick={() => onBack()} className="text-sm font-semibold text-primary">← Back</button>
        {billId && <Button variant="outline" className="text-sm py-1.5 px-3" onClick={() => onPrint(billId)}>Print</Button>}
      </div>

      <div className="px-4">
        <Card className="p-4 mb-4">
          <SectionLabel>Bill Details</SectionLabel>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Bill No."><Input value={bill.bill_no || ""} onChange={(e) => setField("bill_no", e.target.value)} /></Field>
            <Field label="Bill Date"><Input type="date" value={bill.bill_date || ""} onChange={(e) => setField("bill_date", e.target.value)} /></Field>
          </div>
        </Card>

        <Card className="p-4 mb-4">
          <SectionLabel>Party Details</SectionLabel>
          <Field label="Party Name"><Input value={bill.party_name || ""} onChange={(e) => setField("party_name", e.target.value)} /></Field>
          <Field label="Address"><Input value={bill.party_address || ""} onChange={(e) => setField("party_address", e.target.value)} /></Field>
          <Field label="GSTIN (optional)"><Input value={bill.party_gstin || ""} onChange={(e) => setField("party_gstin", e.target.value)} /></Field>
        </Card>

        <Card className="p-4 mb-4">
          <SectionLabel>Items</SectionLabel>
          <div className="space-y-2">
            {items.map((it, idx) => (
              <div key={it._key || it.id} className="bg-paper rounded-lg p-3 border border-border">
                <Input
                  placeholder="Description"
                  value={it.description || ""}
                  onChange={(e) => updateItem(idx, "description", e.target.value)}
                  className="text-sm py-2 mb-2"
                />
                <div className="grid grid-cols-3 gap-2 items-end">
                  <Field label="Qty"><NumberStamp value={it.qty || ""} onChange={(e) => updateItem(idx, "qty", e.target.value)} className="text-sm py-2" /></Field>
                  <Field label="Rate (₹)"><NumberStamp value={it.rate || ""} onChange={(e) => updateItem(idx, "rate", e.target.value)} className="text-sm py-2" /></Field>
                  <div className="text-right">
                    <div className="text-xs text-inkSoft mb-1">Amount</div>
                    <div className="font-mono font-bold text-primary-dark">
                      ₹{((Number(it.qty) || 0) * (Number(it.rate) || 0)).toFixed(2)}
                    </div>
                  </div>
                </div>
                <button onClick={() => removeItem(idx)} className="no-print text-danger text-xs font-semibold mt-2">Remove item</button>
              </div>
            ))}
          </div>
          <button onClick={addItem} className="no-print text-sm font-semibold text-primary mt-3">+ Add item</button>
        </Card>

        <Card className="p-4 mb-4">
          <SectionLabel>Totals</SectionLabel>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <Field label="Tax %"><NumberStamp value={bill.tax_percent || ""} onChange={(e) => setField("tax_percent", e.target.value)} /></Field>
            <Field label="Discount (₹)"><NumberStamp value={bill.discount || ""} onChange={(e) => setField("discount", e.target.value)} /></Field>
          </div>
          <div className="border-t border-border pt-3 space-y-1.5">
            <div className="flex justify-between text-sm"><span className="text-inkSoft">Subtotal</span><span className="font-mono">₹{subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-sm"><span className="text-inkSoft">Tax</span><span className="font-mono">₹{taxAmount.toFixed(2)}</span></div>
            <div className="flex justify-between text-sm"><span className="text-inkSoft">Discount</span><span className="font-mono">-₹{Number(bill.discount || 0).toFixed(2)}</span></div>
            <div className="flex justify-between text-base font-bold pt-2 border-t border-border"><span>Total</span><span className="font-mono text-primary-dark">₹{total.toFixed(2)}</span></div>
          </div>
        </Card>

        <Card className="p-4 mb-4">
          <SectionLabel>Finished Product Photos (up to 5)</SectionLabel>
          <div className="grid grid-cols-3 gap-2 mb-3">
            {photos.map((p, idx) => (
              <div key={p._key || p.id} className="relative aspect-square rounded-lg overflow-hidden border border-border">
                <img src={p.url} alt="Finished product" className="w-full h-full object-cover" />
                <button
                  onClick={() => removePhoto(idx)}
                  className="no-print absolute top-1 right-1 bg-danger text-white rounded-full w-5 h-5 text-xs flex items-center justify-center"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          {photos.length < 5 && (
            <label className="no-print inline-block">
              <span className="text-sm font-semibold text-primary cursor-pointer">+ Add photo ({photos.length}/5)</span>
              <input type="file" accept="image/*" multiple onChange={handlePhotoSelect} className="hidden" />
            </label>
          )}
        </Card>

        <Card className="p-4 mb-4">
          <SectionLabel>Notes</SectionLabel>
          <Input value={bill.notes || ""} onChange={(e) => setField("notes", e.target.value)} placeholder="Any note for this bill…" />
        </Card>

        <Card className="p-4 mb-4">
          <SectionLabel>Extra Points</SectionLabel>
          <ExtraFields extraFields={bill.extra_fields || []} onChange={(arr) => setField("extra_fields", arr)} />
        </Card>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-paper border-t border-border p-4 no-print">
        <Button variant="primary" className="w-full" onClick={handleSave} disabled={saving}>
          {saving ? (uploading ? "Uploading photos…" : "Saving…") : "Save Bill"}
        </Button>
      </div>
    </div>
  );
}
