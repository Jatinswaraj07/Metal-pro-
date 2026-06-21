import { useState, useMemo } from "react";
import { SHAPES, METALS, calcWeight, calcLengthFromWeight } from "../lib/metalCalc";
import { Card, SectionLabel, Field, NumberStamp, Select, Button } from "../components/ui";

export default function CalculatorPage() {
  const [mode, setMode] = useState("weight"); // weight | length
  const [shapeId, setShapeId] = useState("round");
  const [metalId, setMetalId] = useState("mild_steel");
  const [values, setValues] = useState({});
  const [length, setLength] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [targetWeight, setTargetWeight] = useState("");

  const shape = useMemo(() => SHAPES.find((s) => s.id === shapeId), [shapeId]);

  const setVal = (key, v) => setValues((prev) => ({ ...prev, [key]: parseFloat(v) || 0 }));

  const allFieldsFilled = shape && shape.fields.every((f) => values[f.key] > 0);

  const result = useMemo(() => {
    if (!allFieldsFilled) return null;
    if (mode === "weight") {
      if (!shape.noLengthField && !length) return null;
      return calcWeight({ shapeId, metalId, values, lengthMm: parseFloat(length) || 0, quantity });
    } else {
      if (!targetWeight) return null;
      return calcLengthFromWeight({ shapeId, metalId, values, targetWeightKg: parseFloat(targetWeight) || 0 });
    }
  }, [shapeId, metalId, values, length, quantity, targetWeight, mode, allFieldsFilled, shape]);

  const handleShapeChange = (id) => {
    setShapeId(id);
    setValues({});
  };

  return (
    <div className="pb-24">
      <div className="px-4 pt-5 pb-2">
        <h1 className="text-xl font-extrabold text-ink">Metal Weight Calculator</h1>
        <p className="text-sm text-inkSoft">Pick a shape, enter dimensions, get instant weight.</p>
      </div>

      <div className="px-4 mb-4">
        <div className="inline-flex bg-sage rounded-lg p-1 w-full">
          <button
            onClick={() => setMode("weight")}
            className={`flex-1 rounded-md py-2 text-sm font-bold transition ${mode === "weight" ? "bg-primary text-white" : "text-primary-dark"}`}
          >
            Find Weight
          </button>
          <button
            onClick={() => setMode("length")}
            className={`flex-1 rounded-md py-2 text-sm font-bold transition ${mode === "length" ? "bg-primary text-white" : "text-primary-dark"}`}
          >
            Find Length
          </button>
        </div>
      </div>

      <div className="px-4 space-y-4">
        <Card className="p-4">
          <SectionLabel>Shape & Material</SectionLabel>
          <Field label="Shape">
            <Select value={shapeId} onChange={(e) => handleShapeChange(e.target.value)}>
              {SHAPES.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="Metal">
            <Select value={metalId} onChange={(e) => setMetalId(e.target.value)}>
              {METALS.map((m) => (
                <option key={m.id} value={m.id}>{m.name} ({m.density} g/cm³)</option>
              ))}
            </Select>
          </Field>
        </Card>

        <Card className="p-4">
          <SectionLabel>Dimensions</SectionLabel>
          <div className="grid grid-cols-2 gap-3">
            {shape.fields.map((f) => (
              <Field key={f.key} label={`${f.label} (${f.unit})`}>
                <NumberStamp
                  value={values[f.key] || ""}
                  onChange={(e) => setVal(f.key, e.target.value)}
                  placeholder="0"
                />
              </Field>
            ))}
          </div>

          {!shape.noLengthField && mode === "weight" && (
            <Field label="Length (mm)">
              <NumberStamp value={length} onChange={(e) => setLength(e.target.value)} placeholder="0" />
            </Field>
          )}

          {mode === "weight" && (
            <Field label="Quantity (pieces)">
              <NumberStamp value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="1" />
            </Field>
          )}

          {mode === "length" && (
            <Field label="Target weight (kg)">
              <NumberStamp value={targetWeight} onChange={(e) => setTargetWeight(e.target.value)} placeholder="0" />
            </Field>
          )}
        </Card>

        {result && mode === "weight" && (
          <Card className="p-4 bg-primary text-white border-none">
            <div className="text-xs font-bold uppercase tracking-wider text-white/70 mb-1">Result</div>
            <div className="flex items-end justify-between mb-2">
              <span className="text-sm text-white/80">Weight (each piece)</span>
              <span className="font-mono text-2xl font-bold">{result.weightKgEach.toFixed(3)} kg</span>
            </div>
            {quantity > 1 && (
              <div className="flex items-end justify-between pt-2 border-t border-white/20">
                <span className="text-sm text-white/80">Total ({quantity} pcs)</span>
                <span className="font-mono text-2xl font-bold">{result.weightKgTotal.toFixed(3)} kg</span>
              </div>
            )}
          </Card>
        )}

        {result && mode === "length" && (
          <Card className="p-4 bg-primary text-white border-none">
            <div className="text-xs font-bold uppercase tracking-wider text-white/70 mb-1">Result</div>
            <div className="flex items-end justify-between">
              <span className="text-sm text-white/80">Length needed</span>
              <span className="font-mono text-2xl font-bold">{result.lengthMm.toFixed(1)} mm</span>
            </div>
            <div className="text-right text-sm text-white/70 mt-1">
              = {(result.lengthMm / 1000).toFixed(3)} m
            </div>
          </Card>
        )}

        {!result && (
          <div className="text-center text-sm text-inkSoft py-4">
            Fill in all dimensions to see the result.
          </div>
        )}
      </div>
    </div>
  );
}
