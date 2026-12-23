import React, { useEffect, useState } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "./firebase";

const DAYS = [
  { id: 1, label: "Lundi" }, { id: 2, label: "Mardi" }, { id: 3, label: "Mercredi" },
  { id: 4, label: "Jeudi" }, { id: 5, label: "Vendredi" }, { id: 6, label: "Samedi" },
  { id: 0, label: "Dimanche" },
];
const EMPTY_PLANNING = { sessions: [], changes: [], specialEvents: [] };
const planningRef = doc(db, "necAcademie", "planning");

function localISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function fromISO(value) {
  const [y, m, d] = String(value || "").split("-").map(Number);
  return new Date(y || 2000, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}
function addDays(date, n) {
  const out = new Date(date);
  out.setDate(out.getDate() + n);
  return out;
}
function dayName(day) { return DAYS.find((d) => d.id === day)?.label || ""; }
function dateLabel(value, options = { weekday: "long", day: "numeric", month: "long" }) {
  const text = fromISO(value).toLocaleDateString("fr-FR", options);
  return text.charAt(0).toUpperCase() + text.slice(1);
}
function mondayOf(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  const offset = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - offset);
  return d;
}
function weekBounds(weekOffset = 0) {
  const start = addDays(mondayOf(new Date()), weekOffset * 7);
  return { start, end: addDays(start, 6) };
}
function personName(data, staffId) {
  const person = (data.staff || []).find((s) => s.id === staffId);
  return person ? `${person.prenom} ${person.nom}` : "À confirmer";
}
function groupName(data, groupId) {
  return (data.groups || []).find((g) => g.id === groupId)?.name || "Groupe supprimé";
}
function id() { return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; }

function timeFromMatch(match) {
  return `${String(Number(match[1])).padStart(2, "0")}:${String(match[2] || "00").padStart(2, "0")}`;
}
function addMinutes(time, amount) {
  const [h, m] = time.split(":").map(Number);
  const total = (h * 60 + m + amount) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

// Convertit les horaires textuels déjà présents sur les groupes en séances hebdomadaires.
export function buildInitialPlanning(groups = [], staff = []) {
  const sessions = [];
  for (const group of groups) {
    const source = String(group.horaire || "").toLowerCase();
    const day = DAYS.find((d) => new RegExp(`\\b${d.label.toLowerCase()}\\b`, "i").test(source));
    const times = [...source.matchAll(/(\d{1,2})\s*h\s*(\d{1,2})?/g)];
    if (!day || times.length === 0) continue;
    const start = timeFromMatch(times[0]);
    const end = times[1] ? timeFromMatch(times[1]) : addMinutes(start, 60);
    const coach = String(group.coach || "").trim().toLowerCase();
    const assigned = staff.find((s) => (s.groupIds || []).includes(group.id)) ||
      staff.find((s) => coach && `${s.prenom} ${s.nom}`.toLowerCase().includes(coach));
    sessions.push({
      id: `legacy-${group.id}`, groupId: group.id, weekday: day.id,
      start, end, location: group.lieu || "À confirmer", staffId: assigned?.id || "",
    });
  }
  return { ...EMPTY_PLANNING, sessions };
}

export function normalizePlanning(value, groups = [], staff = []) {
  if (!value) return buildInitialPlanning(groups, staff);
  return {
    sessions: Array.isArray(value.sessions) ? value.sessions : [],
    changes: Array.isArray(value.changes) ? value.changes : [],
    specialEvents: Array.isArray(value.specialEvents) ? value.specialEvents : [],
  };
}

// Le planning vit dans son propre document Firestore afin que ses règles d'écriture
// puissent être réservées à l'administrateur général sans toucher au document historique.
export function usePlanningData(authUser, appData) {
  const [planning, setPlanning] = useState(EMPTY_PLANNING);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const groups = appData?.groups || [];
  const staff = appData?.staff || [];
  const sourceKey = JSON.stringify({ groups: groups.map((g) => [g.id, g.horaire, g.coach]), staff: staff.map((x) => [x.id, x.groupIds]) });

  useEffect(() => {
    if (!authUser || !appData) {
      setPlanning(EMPTY_PLANNING);
      setLoading(true);
      setError(null);
      return undefined;
    }
    setLoading(true);
    const fallback = buildInitialPlanning(groups, staff);
    const unsubscribe = onSnapshot(planningRef, (snap) => {
      setPlanning(normalizePlanning(snap.exists() ? snap.data() : null, groups, staff));
      setError(null);
      setLoading(false);
    }, (err) => {
      setPlanning(fallback);
      setError(err);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [authUser?.uid, Boolean(appData), sourceKey]);

  const persistPlanning = async (nextValue) => {
    const next = normalizePlanning(nextValue, groups, staff);
    try {
      await setDoc(planningRef, next);
      setPlanning(next);
      setError(null);
      return true;
    } catch (err) {
      setError(err);
      throw err;
    }
  };
  return { planning, loading, error, persistPlanning };
}

function occurrencesForRange(planning, data, groupIds, startDate, endDate) {
  const sessions = planning?.sessions || [];
  const changes = planning?.changes || [];
  const specials = planning?.specialEvents || [];
  const groups = new Set(groupIds || []);
  const output = [];
  const first = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12);
  const last = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12);

  for (let cursor = first; cursor <= last; cursor = addDays(cursor, 1)) {
    const date = localISO(cursor);
    for (const session of sessions) {
      if (groups.size && !groups.has(session.groupId)) continue;
      if (Number(session.weekday) !== cursor.getDay()) continue;
      const change = changes.find((x) => x.date === date && x.sessionId === session.id);
      const cancelled = change?.kind === "cancel";
      output.push({
        id: `${session.id}-${date}`, date, groupId: session.groupId,
        start: change?.start || session.start, end: change?.end || session.end,
        location: change?.location || session.location,
        staffId: change?.staffId || session.staffId || "",
        title: groupName(data, session.groupId), type: "session", cancelled,
        changeKind: change?.kind || "", note: change?.note || "",
        original: { start: session.start, end: session.end, location: session.location, staffId: session.staffId || "" },
        isReplacement: Boolean(change?.staffId && change.staffId !== session.staffId),
      });
    }
    for (const event of specials) {
      if (event.date !== date) continue;
      const eventGroups = event.groupIds || [];
      if (groups.size && eventGroups.length && !eventGroups.some((g) => groups.has(g))) continue;
      output.push({
        id: event.id, date, groupId: eventGroups[0] || "", groupIds: eventGroups,
        start: event.start || "", end: event.end || "", location: event.location || "",
        staffId: event.staffId || "", title: event.title || "Événement spécial",
        type: "special", cancelled: false, changeKind: "", note: event.note || "",
      });
    }
  }
  return output.sort((a, b) => `${a.date} ${a.start || "00:00"}`.localeCompare(`${b.date} ${b.start || "00:00"}`));
}

function Card({ children, colors, style = {} }) {
  const c = colors;
  return <section style={{ background: c.panel, border: `1px solid ${c.border}`, borderRadius: 16, padding: 16, ...style }}>{children}</section>;
}
function Action({ children, onClick, colors, variant = "primary", disabled = false, style = {} }) {
  const c = colors;
  const skin = variant === "danger"
    ? { background: c.red, color: "#fff", border: "none" }
    : variant === "ghost"
      ? { background: "transparent", color: c.text, border: `1px solid ${c.border}` }
      : { background: c.gold, color: c.bgDeep, border: "none" };
  return <button type="button" disabled={disabled} onClick={onClick} style={{ ...skin, padding: "9px 13px", borderRadius: 10, fontWeight: 700, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.55 : 1, ...style }}>{children}</button>;
}
function Field({ label, value, onChange, colors, type = "text", options, required = false, placeholder = "" }) {
  const c = colors;
  const style = { width: "100%", padding: "9px 10px", borderRadius: 9, border: `1px solid ${c.border}`, background: c.panelLight, color: c.text, fontSize: 13, outline: "none" };
  return <label style={{ display: "grid", gap: 5, color: c.textDim, fontSize: 12 }}>
    <span>{label}{required ? " *" : ""}</span>
    {options ? <select required={required} value={value} onChange={(e) => onChange(e.target.value)} style={style}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select> : <input required={required} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} style={style} />}
  </label>;
}
function Notice({ children, colors, tone = "info" }) {
  const color = tone === "error" ? colors.red : tone === "success" ? colors.green : colors.textDim;
  return <div role="status" style={{ color, fontSize: 12.5, lineHeight: 1.5, marginTop: 8 }}>{children}</div>;
}
function displayRange(start, end) {
  if (!start && !end) return "Horaire à confirmer";
  if (!end) return start;
  return `${start} – ${end}`;
}
function SummaryCard({ item, data, colors, showGroup = false }) {
  const special = item.type === "special";
  const heading = special ? item.title : item.title;
  const changed = Boolean(item.changeKind);
  return <Card colors={colors} style={{ borderLeft: `4px solid ${item.cancelled ? colors.red : special ? colors.gold : item.isReplacement ? colors.green : colors.border}`, opacity: item.cancelled ? 0.84 : 1 }}>
    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start", flexWrap: "wrap" }}>
      <div style={{ color: colors.text, fontWeight: 700, fontSize: 14 }}>{heading}</div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {item.cancelled && <span style={{ color: colors.red, fontSize: 11, fontWeight: 700 }}>ANNULÉ</span>}
        {item.isReplacement && <span style={{ color: colors.green, fontSize: 11, fontWeight: 700 }}>REMPLACEMENT</span>}
        {changed && !item.cancelled && <span style={{ color: colors.gold, fontSize: 11, fontWeight: 700 }}>MODIFIÉ</span>}
        {special && <span style={{ color: colors.gold, fontSize: 11, fontWeight: 700 }}>ÉVÉNEMENT SPÉCIAL</span>}
      </div>
    </div>
    {showGroup && <div style={{ color: colors.gold, fontSize: 12, marginTop: 5 }}>{item.groupId ? groupName(data, item.groupId) : (item.groupIds?.length ? item.groupIds.map((g) => groupName(data, g)).join(", ") : "Tous les groupes")}</div>}
    <div style={{ color: colors.textDim, fontSize: 12.5, marginTop: 7 }}>
      {displayRange(item.start, item.end)}{item.location ? ` · ${item.location}` : ""}
    </div>
    {!item.cancelled && <div style={{ color: colors.textDim, fontSize: 12, marginTop: 4 }}>Encadrant : {personName(data, item.staffId)}</div>}
    {item.changeKind === "modify" && item.original && <div style={{ color: colors.textDim, opacity: 0.8, fontSize: 11, marginTop: 5 }}>Horaire habituel : {displayRange(item.original.start, item.original.end)} · {item.original.location || "Lieu habituel à confirmer"}</div>}
    {item.note && <div style={{ color: colors.textDim, fontSize: 12, marginTop: 7 }}>{item.note}</div>}
  </Card>;
}
function WeekNavigator({ offset, setOffset, colors }) {
  const { start, end } = weekBounds(offset);
  return <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
    <Action colors={colors} variant="ghost" onClick={() => setOffset((n) => n - 1)}>← Semaine précédente</Action>
    <div style={{ color: colors.text, fontWeight: 700, fontSize: 13 }}>{dateLabel(localISO(start), { day: "numeric", month: "short" })} – {dateLabel(localISO(end), { day: "numeric", month: "short", year: "numeric" })}</div>
    <div style={{ display: "flex", gap: 7 }}>
      {offset !== 0 && <Action colors={colors} variant="ghost" onClick={() => setOffset(0)}>Cette semaine</Action>}
      <Action colors={colors} variant="ghost" onClick={() => setOffset((n) => n + 1)}>Semaine suivante →</Action>
    </div>
  </div>;
}

function minutesOf(time) {
  const match = String(time || "").match(/^(\d{1,2}):(\d{2})$/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}
function clockLabel(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}
function TimetableEvent({ item, data, colors }) {
  const border = item.cancelled ? colors.red : item.type === "special" ? colors.gold : item.isReplacement ? colors.green : colors.border;
  return <div style={{ borderLeft: `3px solid ${border}`, borderRadius: 7, background: item.cancelled ? `${colors.red}18` : colors.panelLight, padding: "6px 7px", marginBottom: 4, minHeight: 48, overflowWrap: "anywhere" }}>
    <div style={{ display: "flex", justifyContent: "space-between", gap: 4, alignItems: "flex-start" }}>
      <div style={{ color: colors.text, fontWeight: 700, fontSize: 11.5, lineHeight: 1.25 }}>{item.title}</div>
      {item.cancelled && <span style={{ color: colors.red, fontWeight: 800, fontSize: 9 }}>ANNULÉ</span>}
      {item.isReplacement && <span style={{ color: colors.green, fontWeight: 800, fontSize: 9 }}>REMPL.</span>}
      {item.type === "special" && <span style={{ color: colors.gold, fontWeight: 800, fontSize: 9 }}>ÉVÉN.</span>}
      {item.changeKind === "modify" && !item.cancelled && <span style={{ color: colors.gold, fontWeight: 800, fontSize: 9 }}>MODIFIÉ</span>}
    </div>
    <div style={{ color: item.cancelled ? colors.red : colors.gold, fontWeight: 700, fontSize: 10.5, marginTop: 4 }}>{item.start ? `${item.start}${item.end ? `–${item.end}` : ""}` : "Toute la journée"}</div>
    {item.location && <div style={{ color: colors.textDim, fontSize: 10, marginTop: 3 }}>Lieu : {item.location}</div>}
    {!item.cancelled && item.staffId && <div style={{ color: colors.textDim, fontSize: 10, marginTop: 2 }}>{personName(data, item.staffId)}</div>}
    {item.note && <div style={{ color: colors.textDim, fontSize: 10, marginTop: 3 }}>{item.note}</div>}
  </div>;
}
function WeeklyScheduleGrid({ items, data, colors, weekStart }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const timed = items.flatMap((item) => {
    const start = minutesOf(item.start);
    const end = minutesOf(item.end);
    return start === null ? [] : [start, end ?? start + 30];
  });
  let first = timed.length ? Math.max(6 * 60, Math.floor(Math.min(...timed) / 30) * 30 - 30) : 8 * 60;
  let last = timed.length ? Math.min(23 * 60, Math.ceil(Math.max(...timed) / 30) * 30 + 30) : 10 * 60;
  if (last <= first) last = first + 60;
  const slots = [];
  for (let t = first; t < last; t += 30) slots.push(t);
  const cellFor = (date, slot) => items.filter((item) => {
    if (item.date !== date) return false;
    const start = minutesOf(item.start);
    return start === null ? slot === first : Math.max(first, Math.floor(start / 30) * 30) === slot;
  });
  return <div style={{ overflowX: "auto", border: `1px solid ${colors.border}`, borderRadius: 12, background: colors.bgDeep }}>
    <div style={{ display: "grid", gridTemplateColumns: "64px repeat(7, minmax(132px, 1fr))", gridTemplateRows: `42px repeat(${slots.length}, minmax(68px, auto))`, minWidth: 1040 }}>
      <div style={{ gridColumn: 1, gridRow: 1, padding: 8, color: colors.textDim, fontSize: 10, fontWeight: 700, borderBottom: `1px solid ${colors.border}`, textAlign: "center" }}>HEURE</div>
      {days.map((date, index) => <div key={`h-${index}`} style={{ gridColumn: index + 2, gridRow: 1, padding: 7, textAlign: "center", borderLeft: `1px solid ${colors.border}`, borderBottom: `1px solid ${colors.border}`, color: colors.text, fontSize: 11.5, fontWeight: 700, background: colors.panel }}>
        {dateLabel(localISO(date), { weekday: "short", day: "numeric", month: "short" })}
      </div>)}
      {slots.map((slot, row) => <React.Fragment key={`row-${slot}`}>
        <div style={{ gridColumn: 1, gridRow: row + 2, padding: "5px 4px", borderBottom: `1px solid ${colors.border}`, color: slot % 60 === 0 ? colors.textDim : `${colors.textDim}99`, fontSize: 10, textAlign: "center", background: colors.bgDeep }}>
          {clockLabel(slot)}
        </div>
        {days.map((date, dayIndex) => {
          const dateKey = localISO(date);
          const cellItems = cellFor(dateKey, slot);
          return <div key={`${dateKey}-${slot}`} style={{ gridColumn: dayIndex + 2, gridRow: row + 2, padding: 3, verticalAlign: "top", borderLeft: `1px solid ${colors.border}`, borderBottom: `1px solid ${colors.border}`, background: row % 2 ? `${colors.panel}88` : `${colors.panelLight}55` }}>
            {cellItems.map((item) => <TimetableEvent key={item.id} item={item} data={data} colors={colors} />)}
          </div>;
        })}
      </React.Fragment>)}
    </div>
  </div>;
}

export function PlanningFamille({ data, planning, group, colors }) {
  const [offset, setOffset] = useState(0);
  const { start, end } = weekBounds(offset);
  const items = group ? occurrencesForRange(planning, data, [group.id], start, end) : [];
  return <div style={{ display: "grid", gap: 12, maxWidth: 1100 }}>
    <div style={{ color: colors.textDim, fontSize: 13 }}>Emploi du temps de {group?.name || "votre groupe"}. Les changements de séance se mettent à jour ici en temps réel.</div>
    <WeekNavigator offset={offset} setOffset={setOffset} colors={colors} />
    {items.length === 0 && <Card colors={colors}><div style={{ color: colors.textDim, fontSize: 13 }}>Aucune séance n’est renseignée pour cette semaine. Consultez l’administrateur du club.</div></Card>}
    <WeeklyScheduleGrid items={items} data={data} colors={colors} weekStart={start} />
  </div>;
}

export function PlanningEduc({ data, planning, staffMember, allowedGroupIds = [], colors }) {
  const [offset, setOffset] = useState(0);
  const { start, end } = weekBounds(offset);
  const groupItems = occurrencesForRange(planning, data, null, start, end);
  const allowed = new Set(allowedGroupIds || []);
  const items = groupItems.filter((x) =>
    (x.type === "special" && (!x.groupIds?.length || x.groupIds.some((g) => allowed.has(g)) || x.staffId === staffMember?.id)) ||
    x.staffId === staffMember?.id || (!x.isReplacement && allowed.has(x.groupId))
  );
  const replacements = items.filter((x) => x.isReplacement).length;
  return <div style={{ display: "grid", gap: 12, maxWidth: 1100 }}>
    <Card colors={colors}>
      <div style={{ color: colors.text, fontWeight: 700 }}>Ma semaine · {staffMember ? `${staffMember.prenom} ${staffMember.nom}` : "Encadrant"}</div>
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 10, color: colors.textDim, fontSize: 12.5 }}>
        <span>{items.filter((x) => !x.cancelled).length} séance(s)/événement(s)</span>
        <span>{replacements} remplacement(s) attribué(s)</span>
      </div>
    </Card>
    <WeekNavigator offset={offset} setOffset={setOffset} colors={colors} />
    {items.length === 0 && <Card colors={colors}><div style={{ color: colors.textDim, fontSize: 13 }}>Rien n’est prévu pour vous cette semaine.</div></Card>}
    <WeeklyScheduleGrid items={items} data={data} colors={colors} weekStart={start} />
  </div>;
}

const selectOptions = (items, valueKey, labelKey, firstLabel) => [
  { value: "", label: firstLabel },
  ...items.map((item) => ({ value: item[valueKey], label: item[labelKey] })),
];

export function GestionPlanning({ data, planning, persistPlanning, colors }) {
  const [sessionForm, setSessionForm] = useState({ id: "", groupId: data.groups[0]?.id || "", weekday: "1", start: "09:00", end: "10:00", location: "", staffId: "" });
  const [changeForm, setChangeForm] = useState({ date: localISO(new Date()), sessionId: planning.sessions[0]?.id || "", kind: "modify", start: "", end: "", location: "", staffId: "", note: "" });
  const [eventForm, setEventForm] = useState({ date: localISO(new Date()), title: "", start: "", end: "", location: "", groupId: "", staffId: "", note: "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [gridWeekOffset, setGridWeekOffset] = useState(0);
  const sessions = planning.sessions || [];
  const changes = planning.changes || [];
  const specialEvents = planning.specialEvents || [];
  const staffOptions = selectOptions(data.staff || [], "id", "prenom", "Aucun encadrant attribué").map((x) => {
    const person = data.staff.find((s) => s.id === x.value);
    return person ? { ...x, label: `${person.prenom} ${person.nom}` } : x;
  });
  const groupOptions = selectOptions(data.groups || [], "id", "name", "Choisir un groupe");
  const selectedSession = sessions.find((s) => s.id === changeForm.sessionId);
  const gridBounds = weekBounds(gridWeekOffset);
  const gridItems = occurrencesForRange(planning, data, null, gridBounds.start, gridBounds.end);
  useEffect(() => { if (!changeForm.sessionId && sessions.length) setChangeForm((p) => ({ ...p, sessionId: sessions[0].id })); }, [sessions.length, changeForm.sessionId]);
  const sessionLabel = (session) => `${groupName(data, session.groupId)} · ${dayName(Number(session.weekday))} · ${session.start}–${session.end}`;
  const runSave = async (next) => {
    setBusy(true); setMessage("");
    try { await persistPlanning(next); setMessage("Planning enregistré. Les personnes connectées le verront se mettre à jour."); return true; }
    catch (err) { setMessage("Enregistrement impossible. Vérifiez les règles Firestore et réessayez."); return false; }
    finally { setBusy(false); }
  };
  const saveSession = async (e) => {
    e.preventDefault();
    if (!sessionForm.groupId || !sessionForm.start || !sessionForm.end) return;
    const updated = { ...sessionForm, weekday: Number(sessionForm.weekday) };
    const next = { ...planning, sessions: sessionForm.id ? sessions.map((s) => s.id === sessionForm.id ? updated : s) : [...sessions, { ...updated, id: id() }] };
    const saved = await runSave(next);
    if (saved) setSessionForm({ id: "", groupId: data.groups[0]?.id || "", weekday: "1", start: "09:00", end: "10:00", location: "", staffId: "" });
  };
  const editSession = (session) => setSessionForm({ ...session, weekday: String(session.weekday) });
  const remove = async (key, itemId) => {
    if (!window.confirm("Supprimer cet élément du planning ?")) return;
    await runSave({ ...planning, [key]: planning[key].filter((x) => x.id !== itemId) });
  };
  const saveChange = async (e) => {
    e.preventDefault();
    if (!changeForm.sessionId || !changeForm.date) return;
    const record = { ...changeForm, id: id(), groupId: selectedSession?.groupId || "" };
    const saved = await runSave({ ...planning, changes: [...changes.filter((x) => !(x.date === record.date && x.sessionId === record.sessionId)), record] });
    if (saved) setChangeForm({ date: localISO(new Date()), sessionId: sessions[0]?.id || "", kind: "modify", start: "", end: "", location: "", staffId: "", note: "" });
  };
  const saveEvent = async (e) => {
    e.preventDefault();
    if (!eventForm.date || !eventForm.title.trim()) return;
    const record = { ...eventForm, id: id(), groupIds: eventForm.groupId ? [eventForm.groupId] : [] };
    delete record.groupId;
    const saved = await runSave({ ...planning, specialEvents: [...specialEvents, record] });
    if (saved) setEventForm({ date: localISO(new Date()), title: "", start: "", end: "", location: "", groupId: "", staffId: "", note: "" });
  };
  const updateSessionForm = (key, value) => setSessionForm((p) => ({ ...p, [key]: value }));
  const updateChangeForm = (key, value) => setChangeForm((p) => ({ ...p, [key]: value }));
  const updateEventForm = (key, value) => setEventForm((p) => ({ ...p, [key]: value }));
  const dayOpts = DAYS.map((d) => ({ value: String(d.id), label: d.label }));

  return <div style={{ display: "grid", gap: 14, maxWidth: 980 }}>
    <Card colors={colors}>
      <div style={{ color: colors.text, fontWeight: 700, fontSize: 16 }}>Gestion du planning</div>
      <div style={{ color: colors.textDim, fontSize: 12.5, marginTop: 5, lineHeight: 1.5 }}>Créez les séances hebdomadaires, puis ajoutez des changements ponctuels (horaire, lieu, encadrant ou annulation) et des compétitions/événements spéciaux. L’administrateur général est le seul à pouvoir enregistrer ces changements.</div>
      {message && <Notice colors={colors} tone={message.startsWith("Enregistrement impossible") ? "error" : "success"}>{message}</Notice>}
    </Card>

    <Card colors={colors}>
      <div style={{ color: colors.text, fontWeight: 700, marginBottom: 10 }}>Vue hebdomadaire complète</div>
      <WeekNavigator offset={gridWeekOffset} setOffset={setGridWeekOffset} colors={colors} />
      <WeeklyScheduleGrid items={gridItems} data={data} colors={colors} weekStart={gridBounds.start} />
    </Card>

    <Card colors={colors}>
      <div style={{ color: colors.text, fontWeight: 700, marginBottom: 12 }}>{sessionForm.id ? "Modifier une séance hebdomadaire" : "Ajouter une séance hebdomadaire"}</div>
      <form onSubmit={saveSession} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 10, alignItems: "end" }}>
        <Field label="Groupe" value={sessionForm.groupId} onChange={(v) => updateSessionForm("groupId", v)} options={groupOptions} colors={colors} required />
        <Field label="Jour" value={String(sessionForm.weekday)} onChange={(v) => updateSessionForm("weekday", v)} options={dayOpts} colors={colors} />
        <Field label="Début" type="time" value={sessionForm.start} onChange={(v) => updateSessionForm("start", v)} colors={colors} required />
        <Field label="Fin" type="time" value={sessionForm.end} onChange={(v) => updateSessionForm("end", v)} colors={colors} required />
        <Field label="Lieu" value={sessionForm.location} onChange={(v) => updateSessionForm("location", v)} colors={colors} placeholder="Ex. Piscine municipale" />
        <Field label="Encadrant habituel" value={sessionForm.staffId || ""} onChange={(v) => updateSessionForm("staffId", v)} options={staffOptions} colors={colors} />
        <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}><Action colors={colors} disabled={busy}>{sessionForm.id ? "Enregistrer" : "Ajouter la séance"}</Action>{sessionForm.id && <Action colors={colors} variant="ghost" onClick={() => setSessionForm({ id: "", groupId: data.groups[0]?.id || "", weekday: "1", start: "09:00", end: "10:00", location: "", staffId: "" })}>Annuler</Action>}</div>
      </form>
      <div style={{ display: "grid", gap: 7, marginTop: 14 }}>
        {sessions.length === 0 && <div style={{ color: colors.textDim, fontSize: 12 }}>Aucune séance récurrente n’est encore configurée.</div>}
        {sessions.map((s) => <div key={s.id} style={{ display: "flex", gap: 8, justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", padding: "8px 10px", background: colors.panelLight, borderRadius: 10 }}>
          <div style={{ color: colors.text, fontSize: 12.5 }}>{sessionLabel(s)} · {s.location || "Lieu à confirmer"} · {personName(data, s.staffId)}</div>
          <div style={{ display: "flex", gap: 6 }}><Action colors={colors} variant="ghost" onClick={() => editSession(s)}>Modifier</Action><Action colors={colors} variant="danger" onClick={() => remove("sessions", s.id)}>Supprimer</Action></div>
        </div>)}
      </div>
    </Card>

    <Card colors={colors}>
      <div style={{ color: colors.text, fontWeight: 700, marginBottom: 4 }}>Changement ponctuel ou remplacement</div>
      <div style={{ color: colors.textDim, fontSize: 11.5, marginBottom: 10 }}>Choisissez la séance concernée à la date voulue. Laissez un champ vide pour conserver sa valeur habituelle.</div>
      <form onSubmit={saveChange} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 10, alignItems: "end" }}>
        <Field label="Séance" value={changeForm.sessionId} onChange={(v) => updateChangeForm("sessionId", v)} options={sessions.map((s) => ({ value: s.id, label: sessionLabel(s) }))} colors={colors} required />
        <Field label="Date" type="date" value={changeForm.date} onChange={(v) => updateChangeForm("date", v)} colors={colors} required />
        <Field label="Type" value={changeForm.kind} onChange={(v) => updateChangeForm("kind", v)} options={[{ value: "modify", label: "Modifier / remplacer" }, { value: "cancel", label: "Annuler la séance" }]} colors={colors} />
        {changeForm.kind !== "cancel" && <>
          <Field label="Nouvelle heure de début" type="time" value={changeForm.start} onChange={(v) => updateChangeForm("start", v)} colors={colors} />
          <Field label="Nouvelle heure de fin" type="time" value={changeForm.end} onChange={(v) => updateChangeForm("end", v)} colors={colors} />
          <Field label="Nouveau lieu" value={changeForm.location} onChange={(v) => updateChangeForm("location", v)} colors={colors} placeholder="Laisser vide si inchangé" />
          <Field label="Encadrant / remplaçant" value={changeForm.staffId} onChange={(v) => updateChangeForm("staffId", v)} options={staffOptions} colors={colors} />
        </>}
        <Field label="Message visible" value={changeForm.note} onChange={(v) => updateChangeForm("note", v)} colors={colors} placeholder="Ex. Entrée par le portail nord" />
        <Action colors={colors} disabled={busy || sessions.length === 0}>Enregistrer le changement</Action>
      </form>
      <div style={{ display: "grid", gap: 7, marginTop: 14 }}>
        {changes.map((x) => <div key={x.id} style={{ display: "flex", gap: 8, justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", padding: "8px 10px", background: colors.panelLight, borderRadius: 10 }}>
          <div style={{ color: colors.text, fontSize: 12.5 }}>{dateLabel(x.date)} · {groupName(data, x.groupId || sessions.find((s) => s.id === x.sessionId)?.groupId)} · {x.kind === "cancel" ? "Annulation" : "Modification"}{x.staffId ? ` · ${personName(data, x.staffId)}` : ""}</div>
          <Action colors={colors} variant="danger" onClick={() => remove("changes", x.id)}>Supprimer</Action>
        </div>)}
      </div>
    </Card>

    <Card colors={colors}>
      <div style={{ color: colors.text, fontWeight: 700, marginBottom: 4 }}>Compétition ou événement spécial</div>
      <div style={{ color: colors.textDim, fontSize: 11.5, marginBottom: 10 }}>Un événement associé à un groupe apparaît dans son planning ; « Tous les groupes » le rend visible à toutes les familles.</div>
      <form onSubmit={saveEvent} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 10, alignItems: "end" }}>
        <Field label="Intitulé" value={eventForm.title} onChange={(v) => updateEventForm("title", v)} colors={colors} required placeholder="Ex. Compétition régionale" />
        <Field label="Date" type="date" value={eventForm.date} onChange={(v) => updateEventForm("date", v)} colors={colors} required />
        <Field label="Groupe concerné" value={eventForm.groupId} onChange={(v) => updateEventForm("groupId", v)} options={[{ value: "", label: "Tous les groupes" }, ...groupOptions.slice(1)]} colors={colors} />
        <Field label="Début" type="time" value={eventForm.start} onChange={(v) => updateEventForm("start", v)} colors={colors} />
        <Field label="Fin" type="time" value={eventForm.end} onChange={(v) => updateEventForm("end", v)} colors={colors} />
        <Field label="Lieu" value={eventForm.location} onChange={(v) => updateEventForm("location", v)} colors={colors} placeholder="Ex. Centre aquatique" />
        <Field label="Encadrant responsable" value={eventForm.staffId} onChange={(v) => updateEventForm("staffId", v)} options={staffOptions} colors={colors} />
        <Field label="Informations pratiques" value={eventForm.note} onChange={(v) => updateEventForm("note", v)} colors={colors} placeholder="Rendez-vous, matériel…" />
        <Action colors={colors} disabled={busy}>Ajouter l’événement</Action>
      </form>
      <div style={{ display: "grid", gap: 7, marginTop: 14 }}>
        {specialEvents.map((x) => <div key={x.id} style={{ display: "flex", gap: 8, justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", padding: "8px 10px", background: colors.panelLight, borderRadius: 10 }}>
          <div style={{ color: colors.text, fontSize: 12.5 }}>{dateLabel(x.date)} · {x.title} · {(x.groupIds || []).length ? groupName(data, x.groupIds[0]) : "Tous les groupes"}</div>
          <Action colors={colors} variant="danger" onClick={() => remove("specialEvents", x.id)}>Supprimer</Action>
        </div>)}
      </div>
    </Card>
  </div>;
}
