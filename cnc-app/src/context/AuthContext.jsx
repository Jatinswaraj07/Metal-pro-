import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "../lib/supabaseClient";
import { hashPin, generateJoinCode } from "../lib/pin";

const AuthContext = createContext(null);
const SESSION_KEY = "cncwm_session_v1";

export function AuthProvider({ children }) {
  const [member, setMember] = useState(null);
  const [workshop, setWorkshop] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on load
  useEffect(() => {
    (async () => {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (raw) {
          const { memberId } = JSON.parse(raw);
          const { data: m, error } = await supabase
            .from("members")
            .select("*, workshop:workshops(*)")
            .eq("id", memberId)
            .eq("active", true)
            .maybeSingle();
          if (m && !error) {
            setMember(m);
            setWorkshop(m.workshop);
          } else {
            localStorage.removeItem(SESSION_KEY);
          }
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persistSession = (memberId) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ memberId }));
  };

  const createWorkshop = useCallback(async ({ workshopName, managerName, pin }) => {
    const join_code = generateJoinCode();
    const { data: ws, error: wsErr } = await supabase
      .from("workshops")
      .insert({ name: workshopName, join_code })
      .select()
      .single();
    if (wsErr) throw wsErr;

    const pin_hash = await hashPin(pin);
    const { data: mgr, error: mgrErr } = await supabase
      .from("members")
      .insert({
        workshop_id: ws.id,
        name: managerName,
        pin_hash,
        role: "manager",
        permissions: { calculator: true, jobcard: true, billing: true },
      })
      .select()
      .single();
    if (mgrErr) throw mgrErr;

    persistSession(mgr.id);
    setMember(mgr);
    setWorkshop(ws);
    return { workshop: ws, member: mgr };
  }, []);

  const joinWorkshop = useCallback(async ({ joinCode, name, pin }) => {
    const { data: ws, error: wsErr } = await supabase
      .from("workshops")
      .select("*")
      .ilike("join_code", joinCode.trim())
      .maybeSingle();
    if (wsErr || !ws) throw new Error("Workshop code not found. Check with your manager.");

    const pin_hash = await hashPin(pin);
    const { data: existing } = await supabase
      .from("members")
      .select("*")
      .eq("workshop_id", ws.id)
      .ilike("name", name.trim())
      .maybeSingle();

    let memberRow;
    if (existing) {
      if (existing.pin_hash !== pin_hash) {
        throw new Error("That name already exists with a different PIN. Pick a different name or check your PIN.");
      }
      memberRow = existing;
    } else {
      const { data: created, error: createErr } = await supabase
        .from("members")
        .insert({
          workshop_id: ws.id,
          name: name.trim(),
          pin_hash,
          role: "worker",
          permissions: { calculator: true, jobcard: true, billing: false },
        })
        .select()
        .single();
      if (createErr) throw createErr;
      memberRow = created;
    }

    persistSession(memberRow.id);
    setMember(memberRow);
    setWorkshop(ws);
    return { workshop: ws, member: memberRow };
  }, []);

  const loginManager = useCallback(async ({ joinCode, name, pin }) => {
    const { data: ws, error: wsErr } = await supabase
      .from("workshops")
      .select("*")
      .ilike("join_code", joinCode.trim())
      .maybeSingle();
    if (wsErr || !ws) throw new Error("Workshop code not found.");

    const pin_hash = await hashPin(pin);
    const { data: m, error: mErr } = await supabase
      .from("members")
      .select("*")
      .eq("workshop_id", ws.id)
      .ilike("name", name.trim())
      .eq("pin_hash", pin_hash)
      .eq("active", true)
      .maybeSingle();
    if (mErr || !m) throw new Error("Name or PIN incorrect.");

    persistSession(m.id);
    setMember(m);
    setWorkshop(ws);
    return { workshop: ws, member: m };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setMember(null);
    setWorkshop(null);
  }, []);

  const refreshMember = useCallback(async () => {
    if (!member) return;
    const { data } = await supabase.from("members").select("*").eq("id", member.id).maybeSingle();
    if (data) setMember(data);
  }, [member]);

  return (
    <AuthContext.Provider
      value={{
        member,
        workshop,
        loading,
        isManager: member?.role === "manager",
        createWorkshop,
        joinWorkshop,
        loginManager,
        logout,
        refreshMember,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
