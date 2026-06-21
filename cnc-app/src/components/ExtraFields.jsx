import { useState } from "react";
import { Input, Button } from "./ui";

/**
 * extraFields: [{ label, value }]
 * onChange(newArray)
 */
export default function ExtraFields({ extraFields = [], onChange, printable = false }) {
  const [showAdd, setShowAdd] = useState(false);
  const [label, setLabel] = useState("");
  const [value, setValue] = useState("");

  const addField = () => {
    if (!label.trim()) return;
    onChange([...extraFields, { label: label.trim(), value: value.trim() }]);
    setLabel("");
    setValue("");
    setShowAdd(false);
  };

  const removeField = (idx) => {
    onChange(extraFields.filter((_, i) => i !== idx));
  };

  const updateValue = (idx, v) => {
    const next = [...extraFields];
    next[idx] = { ...next[idx], value: v };
    onChange(next);
  };

  return (
    <div className="mt-2">
      {extraFields.map((f, idx) => (
        <div key={idx} className="flex items-end gap-2 mb-3">
          <label className="block flex-1">
            <span className="block text-[13px] font-semibold text-inkSoft mb-1">{f.label}</span>
            <Input
              value={f.value}
              onChange={(e) => updateValue(idx, e.target.value)}
              placeholder="Enter value"
            />
          </label>
          {!printable && (
            <button
              type="button"
              onClick={() => removeField(idx)}
              className="no-print text-danger text-sm font-semibold px-2 py-2.5 hover:bg-red-50 rounded-lg"
              aria-label={`Remove ${f.label}`}
            >
              Remove
            </button>
          )}
        </div>
      ))}

      {!printable && (
        <div className="no-print">
          {showAdd ? (
            <div className="bg-sage/50 rounded-lg p-3 mb-2">
              <div className="flex flex-col sm:flex-row gap-2 mb-2">
                <Input
                  placeholder="Field name (e.g. Reason for delay)"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  autoFocus
                />
                <Input
                  placeholder="Value (optional)"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button variant="primary" className="text-sm py-1.5 px-3" onClick={addField}>
                  Add field
                </Button>
                <Button
                  variant="ghost"
                  className="text-sm py-1.5 px-3"
                  onClick={() => {
                    setShowAdd(false);
                    setLabel("");
                    setValue("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="text-sm font-semibold text-primary hover:text-primary-dark flex items-center gap-1"
            >
              + Add extra point
            </button>
          )}
        </div>
      )}
    </div>
  );
}
