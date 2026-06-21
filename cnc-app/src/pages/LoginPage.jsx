import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Card, Field, Input, Button } from "../components/ui";

export default function LoginPage() {
  const { createWorkshop, joinWorkshop, loginManager } = useAuth();
  const [mode, setMode] = useState("choose"); // choose | create | join | manager-login
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [workshopName, setWorkshopName] = useState("");
  const [managerName, setManagerName] = useState("");
  const [name, setName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [pin, setPin] = useState("");
  const [pinConfirm, setPinConfirm] = useState("");

  const resetFields = () => {
    setWorkshopName(""); setManagerName(""); setName("");
    setJoinCode(""); setPin(""); setPinConfirm(""); setError("");
  };

  const goTo = (m) => { resetFields(); setMode(m); };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) return setError("PIN must be exactly 4 digits.");
    if (pin !== pinConfirm) return setError("PINs do not match.");
    if (!workshopName.trim() || !managerName.trim()) return setError("Please fill in all fields.");
    setLoading(true);
    try {
      await createWorkshop({ workshopName, managerName, pin });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setError("");
    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) return setError("PIN must be exactly 4 digits.");
    if (!joinCode.trim() || !name.trim()) return setError("Please fill in all fields.");
    setLoading(true);
    try {
      await joinWorkshop({ joinCode, name, pin });
    } catch (err) {
      setError(err.message || "Could not join workshop.");
    } finally {
      setLoading(false);
    }
  };

  const handleManagerLogin = async (e) => {
    e.preventDefault();
    setError("");
    if (!joinCode.trim() || !name.trim() || pin.length !== 4) return setError("Please fill in all fields.");
    setLoading(true);
    try {
      await loginManager({ joinCode, name, pin });
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary text-white text-2xl font-bold mb-3">
            ⚙
          </div>
          <h1 className="text-2xl font-extrabold text-ink tracking-tight">Workshop Manager</h1>
          <p className="text-inkSoft text-sm mt-1">Calculator · Job Cards · Billing</p>
        </div>

        <Card className="p-6">
          {mode === "choose" && (
            <div className="space-y-3">
              <Button variant="primary" className="w-full" onClick={() => goTo("create")}>
                Set up a new workshop
              </Button>
              <Button variant="outline" className="w-full" onClick={() => goTo("manager-login")}>
                Manager login
              </Button>
              <Button variant="ghost" className="w-full" onClick={() => goTo("join")}>
                Worker — join with code
              </Button>
            </div>
          )}

          {mode === "create" && (
            <form onSubmit={handleCreate}>
              <h2 className="text-lg font-bold text-ink mb-4">Set up your workshop</h2>
              <Field label="Workshop name">
                <Input value={workshopName} onChange={(e) => setWorkshopName(e.target.value)} placeholder="e.g. Rapid Engineers" required />
              </Field>
              <Field label="Your name (you'll be the manager)">
                <Input value={managerName} onChange={(e) => setManagerName(e.target.value)} placeholder="e.g. Suresh" required />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Create 4-digit PIN">
                  <Input type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} placeholder="••••" required />
                </Field>
                <Field label="Confirm PIN">
                  <Input type="password" inputMode="numeric" maxLength={4} value={pinConfirm} onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, ""))} placeholder="••••" required />
                </Field>
              </div>
              {error && <p className="text-danger text-sm mb-3">{error}</p>}
              <Button variant="primary" className="w-full mt-1" type="submit" disabled={loading}>
                {loading ? "Setting up…" : "Create workshop"}
              </Button>
              <button type="button" onClick={() => goTo("choose")} className="block w-full text-center text-sm text-inkSoft mt-3 font-medium">
                ← Back
              </button>
            </form>
          )}

          {mode === "manager-login" && (
            <form onSubmit={handleManagerLogin}>
              <h2 className="text-lg font-bold text-ink mb-4">Manager login</h2>
              <Field label="Workshop code">
                <Input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder="e.g. RGT-4821" required />
              </Field>
              <Field label="Your name">
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" required />
              </Field>
              <Field label="PIN">
                <Input type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} placeholder="••••" required />
              </Field>
              {error && <p className="text-danger text-sm mb-3">{error}</p>}
              <Button variant="primary" className="w-full mt-1" type="submit" disabled={loading}>
                {loading ? "Logging in…" : "Log in"}
              </Button>
              <button type="button" onClick={() => goTo("choose")} className="block w-full text-center text-sm text-inkSoft mt-3 font-medium">
                ← Back
              </button>
            </form>
          )}

          {mode === "join" && (
            <form onSubmit={handleJoin}>
              <h2 className="text-lg font-bold text-ink mb-1">Join your workshop</h2>
              <p className="text-sm text-inkSoft mb-4">Ask your manager for the workshop code.</p>
              <Field label="Workshop code">
                <Input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder="e.g. RGT-4821" required />
              </Field>
              <Field label="Your name">
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" required />
              </Field>
              <Field label="Choose a 4-digit PIN" hint="Remember this — you'll use it to log in next time.">
                <Input type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} placeholder="••••" required />
              </Field>
              {error && <p className="text-danger text-sm mb-3">{error}</p>}
              <Button variant="primary" className="w-full mt-1" type="submit" disabled={loading}>
                {loading ? "Joining…" : "Join workshop"}
              </Button>
              <button type="button" onClick={() => goTo("choose")} className="block w-full text-center text-sm text-inkSoft mt-3 font-medium">
                ← Back
              </button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
