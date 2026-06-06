import { useState, useEffect } from "react";
import { supabase } from "./supabase.js";
import { SpeedInsights } from "@vercel/speed-insights/react";

// ─── Theme ─────────────────────────────────────────────────────────────────
const T = {
  saffron: "#E8820C", saffronLight: "#FFF4E6", saffronDark: "#B85E00",
  teal: "#1A5C6B", tealLight: "#E6F4F7", tealDark: "#0D3A45",
  cream: "#F6F1E7", card: "#FFFFFF", dark: "#23201B", muted: "#8A7F6D",
  border: "#E7DECB", success: "#2E7D4F",
  matched: "#5B3A9E", matchedLight: "#F1ECF9",
  red: "#C0392B", redLight: "#FDECEA",
};

const PIN = "23011923";

const COUNTRY_CODES = [
  { code: "+1", flag: "🇺🇸" }, { code: "+91", flag: "🇮🇳" }, { code: "+44", flag: "🇬🇧" },
  { code: "+61", flag: "🇦🇺" }, { code: "+64", flag: "🇳🇿" }, { code: "+33", flag: "🇫🇷" },
  { code: "+49", flag: "🇩🇪" }, { code: "+39", flag: "🇮🇹" }, { code: "+34", flag: "🇪🇸" },
  { code: "+31", flag: "🇳🇱" },
];

// ─── Helpers ───────────────────────────────────────────────────────────────
const fmtTime = (t) => {
  if (!t) return "";
  const [h, m] = t.split(":");
  const hr = parseInt(h);
  return `${hr % 12 || 12}:${m} ${hr >= 12 ? "PM" : "AM"}`;
};
const formatDate = (d) => {
  if (!d) return "";
  try { return new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }); }
  catch { return d; }
};
const displayTime = (t) => {
  if (!t) return "";
  return (t.includes("AM") || t.includes("PM")) ? t : fmtTime(t);
};

// ─── Styles ────────────────────────────────────────────────────────────────
const S = {
  app: { minHeight: "100vh", background: T.cream, fontFamily: "'Georgia', serif", color: T.dark, maxWidth: 900, margin: "0 auto", position: "relative" },
  header: { background: `linear-gradient(135deg, ${T.teal} 0%, ${T.tealDark} 100%)`, padding: "24px 22px 20px", textAlign: "center", position: "relative", overflow: "hidden" },
  hAccent: { position: "absolute", top: -30, right: -30, width: 140, height: 140, borderRadius: "50%", background: "rgba(232,130,12,0.18)", pointerEvents: "none" },
  hAccent2: { position: "absolute", bottom: -40, left: -20, width: 90, height: 90, borderRadius: "50%", background: "rgba(255,255,255,0.06)", pointerEvents: "none" },
  hTitle: { color: "#fff", fontSize: 23, fontWeight: "bold", margin: "6px 0 0", letterSpacing: 0.5 },
  menuBtn: { position: "absolute", top: 20, right: 18, background: "rgba(255,255,255,0.15)", border: "none", color: "#fff", fontSize: 20, width: 40, height: 40, borderRadius: 10, cursor: "pointer", zIndex: 5 },
  body: { padding: "16px" },
  sec: { fontFamily: "sans-serif", fontSize: 11, fontWeight: "700", color: T.muted, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8 },
  bigBtnRow: { display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" },
  bigBtn: c => ({ flex: 1, minWidth: 150, display: "flex", alignItems: "center", gap: 12, padding: "16px", background: c === "saffron" ? T.saffron : T.teal, color: "#fff", border: "none", borderRadius: 16, cursor: "pointer", textAlign: "left", fontSize: 15, fontWeight: "bold", fontFamily: "sans-serif", boxShadow: `0 4px 12px ${c === "saffron" ? "rgba(232,130,12,0.28)" : "rgba(26,92,107,0.28)"}` }),
  bigBtnSub: { fontSize: 11, opacity: 0.85, fontWeight: "400", marginTop: 2, display: "block" },
  filterRow: { display: "flex", gap: 8, overflowX: "auto", paddingBottom: 6, marginBottom: 14 },
  chip: a => ({ flexShrink: 0, padding: "8px 14px", borderRadius: 30, border: `1.5px solid ${a ? T.teal : T.border}`, background: a ? T.teal : T.card, color: a ? "#fff" : T.dark, fontFamily: "sans-serif", fontSize: 13, fontWeight: a ? "700" : "500", cursor: "pointer", whiteSpace: "nowrap" }),
  statsRow: { display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" },
  stat: c => ({ flex: 1, minWidth: 70, background: T.card, borderRadius: 14, padding: "14px 10px", textAlign: "center", border: `1px solid ${T.border}`, borderTop: `3px solid ${c}` }),
  statNum: c => ({ fontFamily: "sans-serif", fontSize: 24, fontWeight: "800", color: c, lineHeight: 1 }),
  statLbl: { fontFamily: "sans-serif", fontSize: 10, color: T.muted, marginTop: 4, textTransform: "uppercase", letterSpacing: 0.5 },
  sectionNote: { fontFamily: "sans-serif", fontSize: 12, color: T.muted, fontStyle: "italic", marginBottom: 14, textAlign: "center" },
  cols: { display: "flex", gap: 14, flexWrap: "wrap" },
  col: { flex: 1, minWidth: 280 },
  colHead: c => ({ fontFamily: "sans-serif", fontSize: 13, fontWeight: "700", color: c, marginBottom: 10, display: "flex", alignItems: "center", gap: 7, paddingBottom: 8, borderBottom: `2px solid ${c}22` }),
  matchHead: { fontFamily: "sans-serif", fontSize: 13, fontWeight: "700", color: T.matched, marginBottom: 10, marginTop: 8, display: "flex", alignItems: "center", gap: 7, paddingBottom: 8, borderBottom: `2px solid ${T.matched}22` },
  rideCard: (type, status) => {
    if (status === "matched") return { background: T.matchedLight, border: `1.5px solid #D3C5EE`, borderRadius: 14, padding: "13px 15px", marginBottom: 10 };
    return { background: T.card, border: `1.5px solid ${type === "driver" ? "#CDE6EB" : "#F6D9AE"}`, borderLeft: `4px solid ${type === "driver" ? T.teal : T.saffron}`, borderRadius: 14, padding: "13px 15px", marginBottom: 10, boxShadow: "0 1px 3px rgba(0,0,0,0.04)" };
  },
  tag: (type, status) => {
    if (status === "matched") return { fontSize: 10, fontFamily: "sans-serif", fontWeight: "700", letterSpacing: 1, color: T.matched, background: "#E3D9F5", padding: "3px 8px", borderRadius: 20, textTransform: "uppercase" };
    return { fontSize: 10, fontFamily: "sans-serif", fontWeight: "700", letterSpacing: 1, color: type === "driver" ? T.teal : T.saffronDark, background: type === "driver" ? "#D7EDF1" : "#FCE3BD", padding: "3px 8px", borderRadius: 20, textTransform: "uppercase" };
  },
  detail: { fontFamily: "sans-serif", fontSize: 13, color: T.muted, marginBottom: 3, display: "flex", alignItems: "flex-start", gap: 6 },
  seatBadge: type => ({ display: "inline-flex", alignItems: "center", gap: 4, background: type === "driver" ? T.tealLight : T.saffronLight, color: type === "driver" ? T.teal : T.saffronDark, fontFamily: "sans-serif", fontSize: 12, fontWeight: "700", padding: "3px 9px", borderRadius: 8 }),
  waBtn: { display: "inline-flex", alignItems: "center", gap: 5, padding: "7px 13px", background: "#25D366", color: "#fff", borderRadius: 20, fontSize: 12, fontFamily: "sans-serif", fontWeight: "600", border: "none", cursor: "pointer", marginTop: 8, textDecoration: "none" },
  manageBtn: { display: "inline-flex", alignItems: "center", gap: 5, padding: "7px 13px", background: T.teal, color: "#fff", borderRadius: 20, fontSize: 12, fontFamily: "sans-serif", fontWeight: "600", border: "none", cursor: "pointer", marginTop: 8, marginLeft: 6 },
  empty: { textAlign: "center", padding: "30px 16px", color: T.muted, fontFamily: "sans-serif", fontSize: 13, background: T.card, borderRadius: 14, border: `1px dashed ${T.border}` },
  formCard: { background: T.card, borderRadius: 16, padding: "18px 16px", border: `1px solid ${T.border}`, marginBottom: 14 },
  label: { display: "block", fontFamily: "sans-serif", fontSize: 12, fontWeight: "600", color: T.teal, marginBottom: 5, marginTop: 13 },
  input: { width: "100%", padding: "11px 13px", border: `1.5px solid ${T.border}`, borderRadius: 10, fontSize: 16, fontFamily: "sans-serif", color: T.dark, background: T.cream, boxSizing: "border-box", outline: "none" },
  select: { width: "100%", padding: "11px 13px", border: `1.5px solid ${T.border}`, borderRadius: 10, fontSize: 16, fontFamily: "sans-serif", color: T.dark, background: T.cream, boxSizing: "border-box", appearance: "none", outline: "none" },
  submitBtn: bg => ({ width: "100%", padding: "15px", background: bg || T.saffron, color: "#fff", border: "none", borderRadius: 12, fontSize: 16, fontWeight: "bold", fontFamily: "sans-serif", cursor: "pointer", marginTop: 16, boxShadow: `0 4px 12px ${bg ? "rgba(46,125,79,0.35)" : "rgba(232,130,12,0.35)"}` }),
  backBtn: { display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: T.teal, fontFamily: "sans-serif", fontSize: 13, cursor: "pointer", padding: "6px 0 14px", fontWeight: "600" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 100, display: "flex", alignItems: "flex-end" },
  modal: { background: T.card, borderRadius: "20px 20px 0 0", padding: "24px 20px 32px", width: "100%", maxWidth: 480, margin: "0 auto", maxHeight: "90vh", overflowY: "auto" },
  modalTitle: { fontFamily: "sans-serif", fontWeight: "700", fontSize: 17, color: T.teal, marginBottom: 4 },
  actionRow: { display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" },
  actionBtn: c => ({ flex: 1, minWidth: 120, padding: "11px 10px", background: c === "confirm" ? T.success : c === "got" ? T.matched : c === "edit" ? T.teal : T.red, color: "#fff", border: "none", borderRadius: 10, fontFamily: "sans-serif", fontSize: 13, fontWeight: "600", cursor: "pointer" }),
  adminInput: { width: "100%", padding: "11px 13px", border: `1.5px solid ${T.border}`, borderRadius: 10, fontSize: 15, fontFamily: "sans-serif", boxSizing: "border-box", marginBottom: 8, background: T.cream, outline: "none" },
  adminBtn: c => ({ padding: "10px 20px", background: c === "del" ? T.red : c === "edit" ? T.saffron : T.teal, color: "#fff", border: "none", borderRadius: 10, fontFamily: "sans-serif", fontSize: 13, fontWeight: "600", cursor: "pointer" }),
  phoneRow: { display: "flex", gap: 8, alignItems: "stretch" },
  ccSelect: { padding: "11px 8px", border: `1.5px solid ${T.border}`, borderRadius: 10, fontSize: 14, fontFamily: "sans-serif", color: T.dark, background: T.cream, outline: "none", width: 90, flexShrink: 0 },
  phoneInput: { flex: 1, padding: "11px 13px", border: `1.5px solid ${T.border}`, borderRadius: 10, fontSize: 16, fontFamily: "sans-serif", color: T.dark, background: T.cream, boxSizing: "border-box", outline: "none", minWidth: 0 },
  loadingBar: { textAlign: "center", padding: "60px 20px", fontFamily: "sans-serif", color: T.muted },
  dbBanner: ok => ({ background: ok ? "#E8F5EE" : "#FFF4E6", border: `1px solid ${ok ? "#A8D5B5" : "#F5C88A"}`, borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontFamily: "sans-serif", fontSize: 12, color: ok ? T.success : T.saffronDark, display: "flex", alignItems: "center", gap: 8 }),
  drawerOverlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 200 },
  drawer: { position: "fixed", top: 0, right: 0, height: "100%", width: 280, maxWidth: "80%", background: T.card, zIndex: 201, boxShadow: "-4px 0 20px rgba(0,0,0,0.15)", padding: "24px 20px", display: "flex", flexDirection: "column", gap: 6 },
  drawerItem: a => ({ display: "flex", alignItems: "center", gap: 12, padding: "14px", borderRadius: 12, background: a ? T.tealLight : "transparent", color: a ? T.teal : T.dark, fontFamily: "sans-serif", fontSize: 15, fontWeight: a ? "700" : "500", cursor: "pointer", border: "none", width: "100%", textAlign: "left" }),
};

// ─── PhoneInput ────────────────────────────────────────────────────────────
function PhoneInput({ cc, onCcChange, phone, onPhoneChange, placeholder }) {
  return (
    <div style={S.phoneRow}>
      <select style={S.ccSelect} value={cc} onChange={e => onCcChange(e.target.value)}>
        {COUNTRY_CODES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.code}</option>)}
      </select>
      <input style={S.phoneInput} type="tel" placeholder={placeholder || "Phone number"} value={phone} onChange={e => onPhoneChange(e.target.value)} />
    </div>
  );
}

// ─── RideCard ──────────────────────────────────────────────────────────────
function RideCard({ ride, onManage, showEvent }) {
  const isM = ride.status === "matched";
  const waLink = `https://wa.me/${ride.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Jai Shri Mataji 🙏 I saw your ride post for ${ride.event_name} — can we coordinate?`)}`;
  return (
    <div style={S.rideCard(ride.type, ride.status)}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <span style={S.tag(ride.type, ride.status)}>{isM ? "✅ Matched" : ride.type === "driver" ? "🚗 Seat Available" : "🙋 Needs Ride"}</span>
        {!isM && <span style={S.seatBadge(ride.type)}>💺 {ride.seats}</span>}
      </div>
      <p style={{ fontWeight: "bold", fontSize: 15, margin: "0 0 6px" }}>{ride.name}</p>
      {showEvent && <p style={{ ...S.detail, color: T.teal, fontWeight: 600 }}><span>🗓️</span>{ride.event_name}</p>}
      <p style={S.detail}><span>📍</span>{ride.location}</p>
      <p style={S.detail}><span>📅</span>{formatDate(ride.date)} &nbsp;·&nbsp; ⏰ {displayTime(ride.time)}</p>
      {isM && <p style={{ ...S.detail, color: T.matched, fontWeight: "600" }}><span>🤝</span>With {ride.matched_with}</p>}
      {ride.notes && (
        <div style={{ background: T.cream, borderRadius: 8, padding: "7px 10px", marginTop: 6 }}>
          <p style={{ fontFamily: "sans-serif", fontSize: 12, color: T.dark, margin: 0, lineHeight: 1.5 }}>
            <span style={{ fontWeight: "700", color: ride.type === "driver" ? T.teal : T.saffronDark }}>🗺️ </span>{ride.notes}
          </p>
        </div>
      )}
      {!isM && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <a href={waLink} style={S.waBtn} target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
          <button style={S.manageBtn} onClick={() => onManage(ride)}>✏️ Manage</button>
        </div>
      )}
    </div>
  );
}

// ─── ManageModal ───────────────────────────────────────────────────────────
function ManageModal({ managingRide, rides, onClose, onSave, onConfirmPickup, onRiderGotRide, onDelete }) {
  const [phase, setPhase] = useState("verify");
  const [cc, setCc] = useState("+1");
  const [phone, setPhone] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [editForm, setEditForm] = useState({});
  if (!managingRide) return null;

  const isDriver = managingRide.type === "driver";
  const ef = (k, v) => setEditForm(f => ({ ...f, [k]: v }));
  const availableRiders = rides.filter(r => r.event_id === managingRide.event_id && r.type === "rider" && r.status === "open");
  const availableDrivers = rides.filter(r => r.event_id === managingRide.event_id && r.type === "driver" && r.status === "open" && r.id !== managingRide.id);

  const handleVerify = () => {
    const entered = (cc + phone).replace(/\D/g, "");
    const stored = managingRide.phone.replace(/\D/g, "");
    if (entered === stored) { setEditForm({ ...managingRide }); setPhase("actions"); setVerifyError(""); }
    else setVerifyError("❌ Number doesn't match. Please try again.");
  };

  const handlePickDriver = (driver) => {
    const msg = encodeURIComponent(`Jai Shri Mataji 🙏\n\nDear ${driver.name},\n\nI am ${managingRide.name} and I saw your ride offer for ${managingRide.event_name}.\n\nCould you kindly confirm if you are able to pick me up from ${managingRide.location}${managingRide.date ? " on " + formatDate(managingRide.date) : ""}${managingRide.time ? " around " + displayTime(managingRide.time) : ""}?\n\nThank you so much 🌸\nJai Shri Mataji`);
    window.open(`https://wa.me/${driver.phone.replace(/\D/g, "")}?text=${msg}`, "_blank");
    onRiderGotRide(managingRide.id, driver.name);
    onClose();
  };

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.modal} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
          <div>
            <p style={S.modalTitle}>✏️ Manage My Post</p>
            <p style={{ fontFamily: "sans-serif", fontSize: 13, color: T.muted, margin: 0 }}>{managingRide.name} · {managingRide.event_name}</p>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: T.muted }}>✕</button>
        </div>

        {phase === "verify" && (
          <div>
            <p style={{ fontFamily: "sans-serif", fontSize: 14, color: T.dark, marginBottom: 10 }}>Enter the phone number you registered with:</p>
            <PhoneInput cc={cc} onCcChange={setCc} phone={phone} onPhoneChange={setPhone} placeholder="Your registered number" />
            {verifyError && <p style={{ fontFamily: "sans-serif", fontSize: 13, color: T.red, marginTop: 8 }}>{verifyError}</p>}
            <p style={{ fontFamily: "sans-serif", fontSize: 11, color: T.muted, marginTop: 6 }}>Showing: <strong>{cc} {phone || "—"}</strong></p>
            <button style={{ ...S.adminBtn(), marginTop: 14, width: "100%", padding: "13px", fontSize: 15 }} onClick={handleVerify}>Verify →</button>
          </div>
        )}

        {phase === "actions" && (
          <div>
            <div style={{ background: isDriver ? T.tealLight : T.saffronLight, borderRadius: 10, padding: "12px 14px", marginBottom: 14 }}>
              <p style={{ fontFamily: "sans-serif", fontSize: 13, margin: "0 0 4px", fontWeight: "600", color: isDriver ? T.teal : T.saffronDark }}>{isDriver ? "🚗 Offering Ride" : "🙋 Needs Ride"}</p>
              <p style={{ fontFamily: "sans-serif", fontSize: 13, color: T.muted, margin: 0 }}>{managingRide.location} · {displayTime(managingRide.time)}{managingRide.date ? " · " + formatDate(managingRide.date) : ""}</p>
              {managingRide.status === "matched" && <p style={{ fontFamily: "sans-serif", fontSize: 13, color: T.matched, margin: "6px 0 0", fontWeight: "600" }}>✅ Matched with: {managingRide.matched_with}</p>}
            </div>
            <div style={S.actionRow}>
              <button style={S.actionBtn("edit")} onClick={() => setPhase("edit")}>✏️ Edit</button>
              {isDriver && managingRide.status === "open" && <button style={S.actionBtn("confirm")} onClick={() => setPhase("pick")}>✅ Confirm Pickup</button>}
              {!isDriver && managingRide.status === "open" && <button style={S.actionBtn("got")} onClick={() => setPhase("got")}>🙏 Got a Ride!</button>}
              <button style={S.actionBtn("del")} onClick={() => { onDelete(managingRide.id); onClose(); }}>🗑 Remove</button>
            </div>
          </div>
        )}

        {phase === "edit" && (
          <div>
            <p style={{ fontFamily: "sans-serif", fontWeight: "600", color: T.teal, marginBottom: 10 }}>Edit your details:</p>
            <label style={S.label}>📍 {isDriver ? "Pickup Location / Starting Point" : "My Pickup Location / Where I Am"}</label>
            <input style={S.input} placeholder="e.g. Woodbridge, Ashram, Edison NJ" value={editForm.location || ""} onChange={e => ef("location", e.target.value)} />
            <label style={S.label}>📅 Date of Travel</label>
            <input style={S.input} type="date" value={editForm.date || ""} onChange={e => ef("date", e.target.value)} />
            <label style={S.label}>⏰ {isDriver ? "Departing At" : "Need to Leave By"}</label>
            <input style={S.input} type="time" value={editForm.time || ""} onChange={e => ef("time", e.target.value)} />
            {editForm.time && <p style={{ fontFamily: "sans-serif", fontSize: 11, color: T.muted, margin: "4px 0 8px" }}>Selected: {fmtTime(editForm.time)}</p>}
            <label style={S.label}>{isDriver ? "Seats Available" : "Number of People"}</label>
            <select style={S.select} value={editForm.seats || "1"} onChange={e => ef("seats", e.target.value)}>
              {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
            <label style={S.label}>🗺️ Route & Pickup Details</label>
            <textarea style={{ ...S.input, minHeight: 72, resize: "vertical", lineHeight: 1.5 }} value={editForm.notes || ""} onChange={e => ef("notes", e.target.value)} placeholder="Describe your route, pickup spots, landmarks..." />
            <div style={S.actionRow}>
              <button style={S.actionBtn("confirm")} onClick={() => { onSave(managingRide.id, editForm); onClose(); }}>💾 Save</button>
              <button style={{ ...S.actionBtn("edit"), background: T.muted }} onClick={() => setPhase("actions")}>Cancel</button>
            </div>
          </div>
        )}

        {phase === "pick" && (
          <div>
            <p style={{ fontFamily: "sans-serif", fontWeight: "600", color: T.teal, marginBottom: 10 }}>Who are you picking up?</p>
            {availableRiders.length === 0 && <p style={{ fontFamily: "sans-serif", fontSize: 14, color: T.muted }}>No open ride requests for this event yet.</p>}
            {availableRiders.map(r => (
              <div key={r.id} style={{ background: T.saffronLight, border: `1px solid #F5C88A`, borderRadius: 10, padding: "11px 14px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ fontFamily: "sans-serif", fontWeight: "600", fontSize: 14, margin: "0 0 2px" }}>{r.name}</p>
                  <p style={{ fontFamily: "sans-serif", fontSize: 12, color: T.muted, margin: 0 }}>📍 {r.location} · ⏰ {displayTime(r.time)}</p>
                </div>
                <button style={{ padding: "7px 12px", background: T.success, color: "#fff", border: "none", borderRadius: 8, fontFamily: "sans-serif", fontSize: 12, fontWeight: "600", cursor: "pointer" }}
                  onClick={() => { onConfirmPickup(managingRide.id, r.name); onClose(); }}>Confirm ✓</button>
              </div>
            ))}
            <button style={{ background: "none", border: "none", color: T.muted, fontFamily: "sans-serif", fontSize: 13, cursor: "pointer", marginTop: 6 }} onClick={() => setPhase("actions")}>← Back</button>
          </div>
        )}

        {phase === "got" && (
          <div>
            <p style={{ fontFamily: "sans-serif", fontWeight: "600", color: T.teal, marginBottom: 4 }}>Who is picking you up?</p>
            <p style={{ fontFamily: "sans-serif", fontSize: 13, color: T.muted, marginBottom: 12 }}>Tap a driver — WhatsApp will open with a polite pickup request 🙏</p>
            {availableDrivers.map(d => (
              <div key={d.id} style={{ background: T.tealLight, border: `1px solid #B2D8E0`, borderRadius: 10, padding: "11px 14px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ fontFamily: "sans-serif", fontWeight: "600", fontSize: 14, margin: "0 0 2px" }}>{d.name}</p>
                  <p style={{ fontFamily: "sans-serif", fontSize: 12, color: T.muted, margin: 0 }}>📍 {d.location} · ⏰ {displayTime(d.time)} · 💺 {d.seats} seats</p>
                </div>
                <button style={{ padding: "7px 12px", background: "#25D366", color: "#fff", border: "none", borderRadius: 8, fontFamily: "sans-serif", fontSize: 12, fontWeight: "600", cursor: "pointer" }}
                  onClick={() => handlePickDriver(d)}>💬 Request</button>
              </div>
            ))}
            <div style={{ background: "#f9f9f9", border: `1px solid ${T.border}`, borderRadius: 10, padding: "11px 14px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <p style={{ fontFamily: "sans-serif", fontSize: 13, color: T.muted, margin: 0 }}>Driver not listed?</p>
              <button style={{ padding: "7px 12px", background: T.matched, color: "#fff", border: "none", borderRadius: 8, fontFamily: "sans-serif", fontSize: 12, fontWeight: "600", cursor: "pointer" }}
                onClick={() => { onRiderGotRide(managingRide.id, null); onClose(); }}>Got Ride ✓</button>
            </div>
            <button style={{ background: "none", border: "none", color: T.muted, fontFamily: "sans-serif", fontSize: 13, cursor: "pointer", marginTop: 6 }} onClick={() => setPhase("actions")}>← Back</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Side Drawer ───────────────────────────────────────────────────────────
function SideDrawer({ open, onClose, onNavigate, current }) {
  if (!open) return null;
  const item = (key, icon, label) => (
    <button style={S.drawerItem(current === key)} onClick={() => { onNavigate(key); onClose(); }}>
      <span style={{ fontSize: 20 }}>{icon}</span>{label}
    </button>
  );
  return (
    <>
      <div style={S.drawerOverlay} onClick={onClose} />
      <div style={S.drawer}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <span style={{ fontFamily: "sans-serif", fontWeight: "700", fontSize: 16, color: T.teal }}>🪷 Menu</span>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: T.muted }}>✕</button>
        </div>
        {item("dashboard", "🏠", "Dashboard")}
        {item("admin", "⚙️", "Admin")}
        <div style={{ marginTop: "auto", fontFamily: "sans-serif", fontSize: 11, color: T.muted, textAlign: "center", paddingTop: 20 }}>
          SY Tristate Rideshare<br />🪷
        </div>
      </div>
    </>
  );
}

// ─── Main App ──────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("dashboard");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [events, setEvents] = useState([]);
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);
  const [filter, setFilter] = useState("all");
  const [rideType, setRideType] = useState(null);
  const [postEventId, setPostEventId] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", countryCode: "+1", location: "", date: "", time: "", seats: "1", notes: "" });
  const [managingRide, setManagingRide] = useState(null);
  const [adminPin, setAdminPin] = useState("");
  const [adminAuth, setAdminAuth] = useState(false);
  const [newEvent, setNewEvent] = useState({ name: "", date: "", icon: "🌸" });
  const [editingEvent, setEditingEvent] = useState(null);
  const [editEventForm, setEditEventForm] = useState({});
  const [posted, setPosted] = useState(false);

  const ff = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    if (!supabase) {
      setEvents([
        { id: 1, name: "Shri Adi Shakti Puja", date: "2026-06-15", icon: "🌸" },
        { id: 2, name: "Guru Puja", date: "2026-07-13", icon: "🪷" },
        { id: 3, name: "Weekly Collective", date: "2026-06-21", icon: "🙏" },
      ]);
      setRides([
        { id: 101, event_id: 1, event_name: "Shri Adi Shakti Puja", type: "driver", name: "Ramesh Sharma", phone: "17321234567", location: "Woodbridge, NJ", date: "2026-06-15", time: "08:00", seats: "3", notes: "Route 9 North, can stop at Ashram.", status: "open", matched_with: null },
        { id: 105, event_id: 1, event_name: "Shri Adi Shakti Puja", type: "driver", name: "Anjali Mehta", phone: "19735551234", location: "Edison, NJ", date: "2026-06-15", time: "08:15", seats: "2", notes: "Leaving sharp, space for 2.", status: "open", matched_with: null },
        { id: 102, event_id: 1, event_name: "Shri Adi Shakti Puja", type: "rider", name: "Sunita Patel", phone: "19081234567", location: "Basking Ridge, NJ", date: "2026-06-15", time: "08:30", seats: "1", notes: "Near train station.", status: "open", matched_with: null },
        { id: 106, event_id: 1, event_name: "Shri Adi Shakti Puja", type: "rider", name: "Kiran Rao", phone: "19735559876", location: "Maplewood, NJ", date: "2026-06-15", time: "08:00", seats: "2", notes: "Myself + mother.", status: "open", matched_with: null },
        { id: 103, event_id: 1, event_name: "Shri Adi Shakti Puja", type: "driver", name: "Vijay Kulkarni", phone: "17329876543", location: "Edison, NJ", date: "2026-06-15", time: "07:30", seats: "2", notes: "", status: "matched", matched_with: "Meera Joshi" },
        { id: 104, event_id: 1, event_name: "Shri Adi Shakti Puja", type: "rider", name: "Meera Joshi", phone: "19089876543", location: "Ashram", date: "2026-06-15", time: "07:30", seats: "1", notes: "", status: "matched", matched_with: "Vijay Kulkarni" },
        { id: 201, event_id: 2, event_name: "Guru Puja", type: "driver", name: "Prakash Iyer", phone: "12015551234", location: "Jersey City, NJ", date: "2026-07-13", time: "09:00", seats: "4", notes: "Big car, lots of room.", status: "open", matched_with: null },
      ]);
      setDbConnected(false);
      setLoading(false);
      return;
    }
    try {
      const [{ data: evData }, { data: rdData }] = await Promise.all([
        supabase.from("events").select("*").order("created_at", { ascending: true }),
        supabase.from("rides").select("*").order("created_at", { ascending: false }),
      ]);
      setEvents(evData || []);
      setRides(rdData || []);
      setDbConnected(true);
    } catch (e) { console.error(e); setDbConnected(false); }
    setLoading(false);
  };

 const addRide = async (ride) => {
  if (supabase) {
    const { data, error } = await supabase.from("rides").insert([ride]).select().single();
    if (error) { alert("Failed to post ride: " + (error.message || JSON.stringify(error))); return; }
    setRides(r => [data, ...r]);
  } else setRides(r => [{ ...ride, id: Date.now() }, ...r]);
};
  const updateRide = async (id, updates) => {
    if (supabase) await supabase.from("rides").update(updates).eq("id", id);
    setRides(r => r.map(x => x.id === id ? { ...x, ...updates } : x));
  };
  const deleteRide = async (id) => {
    if (supabase) await supabase.from("rides").delete().eq("id", id);
    setRides(r => r.filter(x => x.id !== id));
  };
  const addEvent = async () => {
  if (!newEvent.name || !newEvent.date) return;
  if (supabase) {
    const { data, error } = await supabase.from("events").insert([newEvent]).select().single();
    if (error) { alert("Failed to add event: " + (error.message || JSON.stringify(error))); return; }
    setEvents(e => [...e, data]);
    setNewEvent({ name: "", date: "", icon: "🌸" });
  } else {
    setEvents(e => [...e, { id: Date.now(), ...newEvent }]);
    setNewEvent({ name: "", date: "", icon: "🌸" });
    alert("⚠️ Demo mode: event added locally only and will reset on page refresh.\nTo persist events, configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your Vercel environment variables.");
  }
};
  const saveEditEvent = async () => {
  if (!editingEvent) return;
  if (supabase) {
    const { error } = await supabase.from("events").update(editEventForm).eq("id", editingEvent.id);
    if (error) { alert("Failed to update event: " + (error.message || JSON.stringify(error))); return; }
  }
  setEvents(e => e.map(x => x.id === editingEvent.id ? { ...x, ...editEventForm } : x));
  setEditingEvent(null);
};
 const deleteEvent = async (id) => {
  if (supabase) {
    const { error } = await supabase.from("events").delete().eq("id", id);
    if (error) { alert("Failed to delete event: " + (error.message || JSON.stringify(error))); return; }
    await supabase.from("rides").delete().eq("event_id", id);
  }
  setEvents(e => e.filter(x => x.id !== id));
  setRides(r => r.filter(x => x.event_id !== id));
};

  const startPost = (type) => {
    setRideType(type);
    setPostEventId(filter !== "all" ? Number(filter) : (events[0]?.id ?? null));
    setForm({ name: "", phone: "", countryCode: "+1", location: "", date: "", time: "", seats: "1", notes: "" });
    setPosted(false);
    setView("post");
  };

  const handleSubmit = async () => {
    const ev = events.find(e => e.id === Number(postEventId));
    if (!ev || !form.name || !form.phone || !form.location || !form.date || !form.time) return;
    const fullPhone = (form.countryCode + form.phone).replace(/\D/g, "");
    await addRide({ event_id: ev.id, event_name: ev.name, type: rideType, name: form.name, phone: fullPhone, location: form.location, date: form.date, time: form.time, seats: form.seats, notes: form.notes, status: "open", matched_with: null });
    setPosted(true);
  };

  const handleConfirmPickup = async (driverId, riderName) => {
    const driver = rides.find(r => r.id === driverId);
    await updateRide(driverId, { status: "matched", matched_with: riderName });
    const rider = rides.find(r => r.type === "rider" && r.name === riderName && r.event_id === driver.event_id);
    if (rider) await updateRide(rider.id, { status: "matched", matched_with: driver.name });
  };
  const handleRiderGotRide = async (rideId, driverName) => {
    const rider = rides.find(r => r.id === rideId);
    await updateRide(rideId, { status: "matched", matched_with: driverName || "a yogi" });
    if (driverName) {
      const driver = rides.find(r => r.type === "driver" && r.name === driverName && r.event_id === rider.event_id);
      if (driver) await updateRide(driver.id, { status: "matched", matched_with: rider.name });
    }
  };

  const visible = filter === "all" ? rides : rides.filter(r => r.event_id === Number(filter));
  const drivers = visible.filter(r => r.type === "driver" && r.status === "open");
  const riders = visible.filter(r => r.type === "rider" && r.status === "open");
  const matchedDrivers = visible.filter(r => r.status === "matched" && r.type === "driver");

  const renderDashboard = () => {
    if (loading) return <div style={S.loadingBar}><span style={{ fontSize: 36, display: "block", marginBottom: 12 }}>🪷</span>Loading...</div>;
    return (
      <div>
        {!dbConnected && <div style={S.dbBanner(false)}><span>🧪</span><span>Demo mode — data resets on refresh. Connect Supabase to save.</span></div>}

        <div style={S.bigBtnRow}>
          <button style={S.bigBtn("teal")} onClick={() => startPost("driver")}>
            <span style={{ fontSize: 28 }}>🚗</span>
            <span>I Have a Seat<span style={S.bigBtnSub}>Offer a ride</span></span>
          </button>
          <button style={S.bigBtn("saffron")} onClick={() => startPost("rider")}>
            <span style={{ fontSize: 28 }}>🙋</span>
            <span>I Need a Ride<span style={S.bigBtnSub}>Request a lift</span></span>
          </button>
        </div>

        <p style={S.sec}>Filter by Event</p>
        <div style={S.filterRow}>
          <button style={S.chip(filter === "all")} onClick={() => setFilter("all")}>🗓️ All Events</button>
          {events.map(e => (
            <button key={e.id} style={S.chip(filter === String(e.id))} onClick={() => setFilter(String(e.id))}>{e.icon} {e.name}</button>
          ))}
        </div>

        <div style={S.statsRow}>
          <div style={S.stat(T.teal)}><div style={S.statNum(T.teal)}>{drivers.length}</div><div style={S.statLbl}>Seats Open</div></div>
          <div style={S.stat(T.saffron)}><div style={S.statNum(T.saffron)}>{riders.length}</div><div style={S.statLbl}>Need Ride</div></div>
          <div style={S.stat(T.matched)}><div style={S.statNum(T.matched)}>{matchedDrivers.length}</div><div style={S.statLbl}>Matched</div></div>
        </div>

        <p style={S.sectionNote}>
          {filter === "all" ? "Showing all events" : `${events.find(e => e.id === Number(filter))?.name} · ${formatDate(events.find(e => e.id === Number(filter))?.date)}`}
        </p>

        <div style={S.cols}>
          <div style={S.col}>
            <div style={S.colHead(T.teal)}>🚗 Seats Available ({drivers.length})</div>
            {drivers.length === 0 ? <div style={S.empty}>No seats offered yet 🌸</div> : drivers.map(r => <RideCard key={r.id} ride={r} onManage={setManagingRide} showEvent={filter === "all"} />)}
          </div>
          <div style={S.col}>
            <div style={S.colHead(T.saffron)}>🙋 Need a Ride ({riders.length})</div>
            {riders.length === 0 ? <div style={S.empty}>No requests yet 🌸</div> : riders.map(r => <RideCard key={r.id} ride={r} onManage={setManagingRide} showEvent={filter === "all"} />)}
          </div>
        </div>

        {matchedDrivers.length > 0 && (
          <div style={{ marginTop: 20 }}>
            <div style={S.matchHead}>🤝 Confirmed Matches ({matchedDrivers.length})</div>
            <div style={S.cols}>
              {matchedDrivers.map(r => (
                <div key={r.id} style={{ ...S.col, minWidth: 280 }}><RideCard ride={r} onManage={setManagingRide} showEvent={filter === "all"} /></div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderPost = () => {
    if (posted) return (
      <div style={{ textAlign: "center", padding: "40px 16px" }}>
        <span style={{ fontSize: 60, display: "block", marginBottom: 14 }}>🙏</span>
        <h2 style={{ color: T.success, fontFamily: "sans-serif", margin: "0 0 10px" }}>Posted!</h2>
        <p style={{ color: T.muted, fontFamily: "sans-serif", fontSize: 14, lineHeight: 1.6 }}>
          {rideType === "driver" ? "Thank you for offering a ride. Others will contact you on WhatsApp." : "Your request is live. A yogi will reach out to you."}
        </p>
        <p style={{ fontFamily: "sans-serif", fontSize: 12, color: T.teal, marginTop: 14 }}>Tap <strong>"Manage"</strong> on your card to edit or confirm a match.</p>
        <button style={S.submitBtn(T.teal)} onClick={() => setView("dashboard")}>← Back to Dashboard</button>
      </div>
    );
    return (
      <div>
        <button style={S.backBtn} onClick={() => setView("dashboard")}>← Back to Dashboard</button>
        <div style={S.formCard}>
          <div style={{ textAlign: "center", marginBottom: 14 }}>
            <span style={{ fontSize: 34 }}>{rideType === "driver" ? "🚗" : "🙋"}</span>
            <h3 style={{ margin: "6px 0 4px", fontFamily: "sans-serif", fontSize: 16, color: rideType === "driver" ? T.teal : T.saffronDark }}>
              {rideType === "driver" ? "Offer a Ride (I Have a Seat)" : "Request a Ride (I Need a Ride)"}
            </h3>
          </div>

          <label style={S.label}>🗓️ Which Event?</label>
          <select style={S.select} value={postEventId || ""} onChange={e => setPostEventId(e.target.value)}>
            {events.map(e => <option key={e.id} value={e.id}>{e.icon} {e.name} · {formatDate(e.date)}</option>)}
          </select>

          <label style={S.label}>Your Full Name</label>
          <input style={S.input} placeholder="e.g. Radha Devi" value={form.name} onChange={e => ff("name", e.target.value)} />

          <label style={S.label}>WhatsApp / Phone Number</label>
          <PhoneInput cc={form.countryCode} onCcChange={v => ff("countryCode", v)} phone={form.phone} onPhoneChange={v => ff("phone", v)} placeholder="e.g. 732-555-1234" />
          <p style={{ fontFamily: "sans-serif", fontSize: 11, color: T.muted, margin: "5px 0 0" }}>Full number: <strong>{form.countryCode} {form.phone || "—"}</strong> · Remember this to manage your post</p>

          <label style={S.label}>{rideType === "driver" ? "📍 Pickup Location / Starting Point" : "📍 My Pickup Location / Where I Am"}</label>
          <input style={S.input} placeholder={rideType === "driver" ? "e.g. Woodbridge, Ashram, Edison NJ" : "e.g. Basking Ridge, near train station"} value={form.location} onChange={e => ff("location", e.target.value)} />

          <label style={S.label}>📅 Date of Travel</label>
          <input style={S.input} type="date" value={form.date} onChange={e => ff("date", e.target.value)} />

          <label style={S.label}>⏰ {rideType === "driver" ? "Departing At" : "Need to Leave By"}</label>
          <input style={S.input} type="time" value={form.time} onChange={e => ff("time", e.target.value)} />
          {form.time && <p style={{ fontFamily: "sans-serif", fontSize: 11, color: T.muted, margin: "4px 0 0" }}>Selected: {fmtTime(form.time)}</p>}

          <label style={S.label}>{rideType === "driver" ? "Seats Available" : "Number of People"}</label>
          <select style={S.select} value={form.seats} onChange={e => ff("seats", e.target.value)}>
            {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
          </select>

          <label style={S.label}>{rideType === "driver" ? "🗺️ Route & Pickup Details" : "🗺️ Any helpful location details?"}</label>
          <textarea style={{ ...S.input, minHeight: 80, resize: "vertical", lineHeight: 1.5 }}
            placeholder={rideType === "driver" ? "e.g. Starting from Woodbridge. Route 9 North. Can stop at Ashram. Reaching CJ by 9:30 AM." : "e.g. Near Basking Ridge train station. Can walk 5 mins. Flexible on time."}
            value={form.notes} onChange={e => ff("notes", e.target.value)} />

          <button style={S.submitBtn()} onClick={handleSubmit}>✅ Post My {rideType === "driver" ? "Ride Offer" : "Ride Request"}</button>
        </div>
      </div>
    );
  };

  const renderAdmin = () => {
    if (!adminAuth) return (
      <div>
        <button style={S.backBtn} onClick={() => setView("dashboard")}>← Back to Dashboard</button>
        <div style={S.formCard}>
          <div style={{ textAlign: "center", marginBottom: 16 }}>
            <span style={{ fontSize: 34 }}>🔐</span>
            <h3 style={{ fontFamily: "sans-serif", color: T.teal, margin: "8px 0 4px" }}>Admin Access</h3>
            <p style={{ color: T.muted, fontFamily: "sans-serif", fontSize: 13, margin: 0 }}>Enter PIN to manage events</p>
          </div>
          <input style={S.adminInput} type="password" placeholder="Enter PIN" value={adminPin}
            onChange={e => setAdminPin(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && adminPin === PIN) setAdminAuth(true); }} />
          <button style={{ ...S.adminBtn(), width: "100%", padding: "12px" }}
            onClick={() => { if (adminPin === PIN) setAdminAuth(true); else alert("Wrong PIN"); }}>Enter</button>
        </div>
      </div>
    );
    return (
      <div>
        <button style={S.backBtn} onClick={() => setView("dashboard")}>← Back to Dashboard</button>
        <div style={S.dbBanner(dbConnected)}>
          <span>{dbConnected ? "✅" : "🧪"}</span>
          <span>{dbConnected ? "Supabase connected — data is persistent." : "Demo mode — data resets on refresh."}</span>
        </div>

        <div style={S.formCard}>
          <p style={S.sec}>Add New Event</p>
          <label style={S.label}>Event Name</label>
          <input style={S.adminInput} placeholder="e.g. Guru Puja" value={newEvent.name} onChange={e => setNewEvent(n => ({ ...n, name: e.target.value }))} />
          <label style={S.label}>📅 Event Date</label>
          <input style={S.adminInput} type="date" value={newEvent.date} onChange={e => setNewEvent(n => ({ ...n, date: e.target.value }))} />
          {newEvent.date && <p style={{ fontFamily: "sans-serif", fontSize: 11, color: T.muted, margin: "0 0 8px" }}>Selected: {formatDate(newEvent.date)}</p>}
          <label style={S.label}>Icon Emoji</label>
          <input style={S.adminInput} placeholder="🌸" value={newEvent.icon} onChange={e => setNewEvent(n => ({ ...n, icon: e.target.value }))} />
          <button style={S.adminBtn()} onClick={addEvent}>➕ Add Event</button>
        </div>

        {editingEvent && (
          <div style={{ ...S.formCard, border: `2px solid ${T.saffron}` }}>
            <p style={{ ...S.sec, color: T.saffronDark }}>✏️ Editing: {editingEvent.name}</p>
            <label style={S.label}>Event Name</label>
            <input style={S.adminInput} value={editEventForm.name || ""} onChange={e => setEditEventForm(f => ({ ...f, name: e.target.value }))} />
            <label style={S.label}>📅 Event Date</label>
            <input style={S.adminInput} type="date" value={editEventForm.date || ""} onChange={e => setEditEventForm(f => ({ ...f, date: e.target.value }))} />
            {editEventForm.date && <p style={{ fontFamily: "sans-serif", fontSize: 11, color: T.muted, margin: "0 0 8px" }}>Selected: {formatDate(editEventForm.date)}</p>}
            <label style={S.label}>Icon Emoji</label>
            <input style={S.adminInput} value={editEventForm.icon || ""} onChange={e => setEditEventForm(f => ({ ...f, icon: e.target.value }))} />
            <div style={{ display: "flex", gap: 8 }}>
              <button style={S.adminBtn()} onClick={saveEditEvent}>💾 Save Changes</button>
              <button style={{ ...S.adminBtn(), background: T.muted }} onClick={() => setEditingEvent(null)}>Cancel</button>
            </div>
          </div>
        )}

        <p style={S.sec}>Events ({events.length})</p>
        {events.map(ev => (
          <div key={ev.id} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: "13px 16px", marginBottom: 9, display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 24 }}>{ev.icon}</span>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: "bold", fontSize: 15, margin: 0 }}>{ev.name}</p>
              <p style={{ fontSize: 12, color: T.muted, fontFamily: "sans-serif", margin: "2px 0 0" }}>{formatDate(ev.date)}</p>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button style={{ ...S.adminBtn("edit"), padding: "6px 12px", fontSize: 12 }} onClick={() => { setEditingEvent(ev); setEditEventForm({ name: ev.name, date: ev.date, icon: ev.icon }); }}>✏️ Edit</button>
              <button style={{ ...S.adminBtn("del"), padding: "6px 12px", fontSize: 12 }} onClick={() => deleteEvent(ev.id)}>🗑</button>
            </div>
          </div>
        ))}

        <p style={{ ...S.sec, marginTop: 20 }}>All Ride Posts ({rides.length})</p>
        {rides.length === 0 && <p style={{ color: T.muted, fontFamily: "sans-serif", fontSize: 13 }}>None yet.</p>}
        {rides.map(r => (
          <div key={r.id} style={{ ...S.rideCard(r.type, r.status), display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <span style={S.tag(r.type, r.status)}>{r.status === "matched" ? "✅ Matched" : r.type === "driver" ? "🚗 Driver" : "🙋 Rider"}</span>
              <p style={{ fontFamily: "sans-serif", fontWeight: "600", fontSize: 14, margin: "6px 0 2px" }}>{r.name}</p>
              <p style={{ fontFamily: "sans-serif", fontSize: 12, color: T.muted, margin: 0 }}>{r.event_name} · {r.location} · {displayTime(r.time)}</p>
              {r.matched_with && <p style={{ fontFamily: "sans-serif", fontSize: 12, color: T.matched, margin: "4px 0 0" }}>With: {r.matched_with}</p>}
            </div>
            <button style={{ padding: "5px 10px", background: T.redLight, color: T.red, border: `1px solid #f5c6c6`, borderRadius: 8, fontFamily: "sans-serif", fontSize: 12, cursor: "pointer" }} onClick={() => deleteRide(r.id)}>✕</button>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div style={S.app}>
      <div style={S.header}>
        <div style={S.hAccent} /><div style={S.hAccent2} />
        <button style={S.menuBtn} onClick={() => setDrawerOpen(true)}>☰</button>
        <span style={{ fontSize: 32, display: "block", position: "relative" }}>🪷</span>
        <h1 style={S.hTitle}>SY Tristate Rideshare</h1>
      </div>

      <div style={S.body}>
        {view === "dashboard" && renderDashboard()}
        {view === "post" && renderPost()}
        {view === "admin" && renderAdmin()}
      </div>

      <SideDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} onNavigate={setView} current={view} />

      <ManageModal
        managingRide={managingRide}
        rides={rides}
        onClose={() => setManagingRide(null)}
        onSave={(id, ef) => updateRide(id, ef)}
        onConfirmPickup={handleConfirmPickup}
        onRiderGotRide={handleRiderGotRide}
        onDelete={deleteRide}
      />
      <SpeedInsights />
    </div>
  );
}
