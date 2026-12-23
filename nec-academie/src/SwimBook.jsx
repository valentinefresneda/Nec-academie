import React, { useEffect, useState } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "./firebase";

const SWIM_BOOK_REF = doc(db, "necAcademie", "swimBook");
const EMPTY_BOOK = { students: {} };

export function useSwimBookData(authUser) {
  const [bookData, setBookData] = useState(EMPTY_BOOK);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (!authUser) {
      setBookData(EMPTY_BOOK);
      setLoading(true);
      setError(null);
      return undefined;
    }
    setLoading(true);
    const unsubscribe = onSnapshot(SWIM_BOOK_REF, (snapshot) => {
      setBookData(snapshot.exists() ? { students: snapshot.data().students || {} } : EMPTY_BOOK);
      setError(null);
      setLoading(false);
    }, (err) => {
      setBookData(EMPTY_BOOK);
      setError(err);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [authUser?.uid]);

  const persistBook = async (nextValue) => {
    const next = { students: nextValue?.students || {} };
    setError(null);
    try {
      await setDoc(SWIM_BOOK_REF, next);
      setBookData(next);
    } catch (err) {
      setError(err);
      throw err;
    }
  };
  return { bookData, loading, error, persistBook };
}

export const SWIM_LEVELS = [
  {
    id: "jardin-aquatique", name: "Jardin Aquatique", objective: "Se familiariser avec le milieu aquatique",
    validation: "Validation du niveau pour entrer en Boutchou",
    skills: [
      "Je me déplace à l’aide d’un seul appui (mur ou matériel de flottaison) sur le ventre ou sur le dos.",
      "Je mets la tête sous l’eau pendant 3 s.",
      "Je fais l’étoile de mer sur le ventre et sur le dos (avec appui au mur).",
      "Je passe sous différents objets (perche, tapis…).",
      "Je fais un saut bouteille pour entrer dans l’eau.",
      "Je me déplace sereinement dans le grand bain (avec les épaules dans l’eau).",
      "Je vais chercher des objets au fond de l’eau (avec la perche à 1,20 m de profondeur).",
      "Je lâche le mur pendant 15 m.",
    ],
  },
  {
    id: "boutchou", name: "Boutchou", objective: "Se déplacer sur 15 m sans appui et sans équipement",
    validation: "Validation du niveau pour entrer en Dragon Blanc",
    skills: [
      "Je nage sur le dos 25 m sans aide, sans équipement.",
      "Je nage sur le ventre 15 m sans aide, sans équipement.",
      "Je fais l’étoile de mer sur le ventre et sur le dos (sans appui au mur).",
      "Je passe de la position ventrale à dorsale, ou inversement.",
      "Je pratique la respiration aquatique (expiration dans l’eau et inspiration).",
      "Je vais en plongeon canard toucher le fond du bassin (1 m).",
      "Je saute du plot sans aide.",
      "Je fais la boule pendant 5 s.",
    ],
  },
  {
    id: "dragon-blanc", name: "Dragon Blanc", objective: "Réaliser 25 m sur le dos ou sur le ventre",
    validation: "Validation du niveau pour entrer en Dragon Jaune",
    skills: [
      "Je nage le dos avec la tête fixe, dans le prolongement de mon corps et les bras en opposition.",
      "Je nage le crawl avec la tête fixe dans le prolongement de mon corps et avec la respiration latérale.",
      "Je maîtrise les différents déséquilibres : chute arrière ou avant, roulade arrière ou avant.",
      "Quand je nage, je suis aligné(e) (sur la même ligne : talons, hanche, épaule et tête).",
      "Je maîtrise la remontée passive.",
      "Je m’aligne en flèche sur le dos et sur le ventre.",
      "J’utilise ma flèche pour plonger.",
      "J’arrive à passer d’une flèche ventrale à dorsale sans déformation de la position.",
      "Je sais réaliser une rotation avant et arrière dans l’axe (dans l’eau).",
    ],
  },
  {
    id: "dragon-jaune", name: "Dragon Jaune", objective: "Réaliser 50 m en crawl et dos dans une nage codifiée",
    validation: "Validation du niveau pour entrer en Dragon Rouge",
    skills: [
      "Je nage le dos avec ma tête en auto-grandissement et mes bras en opposition.",
      "Je nage le crawl avec la respiration latérale (avec un œil dans l’eau), 3 temps.",
      "Je plonge du plot et réalise une coulée passive en flèche (5 m).",
      "Je réalise des poussées du mur en étant en flèche (coulée passive de 3 m).",
      "Mes battements ne partent pas du genou (ils ne sortent pas de l’eau).",
      "Je pars en flèche sous l’eau et réalise une coulée en ondulation (5 m).",
      "Je nage en crawl puis je réalise un virage culbute en repartant sur le dos (coulée passive D : 3 m).",
      "Je nage la brasse avec un ciseau symétrique et une traction de bras jusqu’à la poitrine.",
      "Je réalise une rotation avant à partir d’une position accroupie au bord.",
      "Je nage en crawl polo (avec et sans un ballon entre les mains).",
    ],
  },
  {
    id: "dragon-rouge", name: "Dragon Rouge", objective: "Réaliser 100 m 3 nages dans des nages codifiées (crawl, dos, brasse)",
    validation: "Validation du niveau pour entrer en Dragon Argent",
    skills: [
      "Je nage le crawl en auto-grandissement avec la respiration latérale et un retour de bras relâché (coude haut : 90°).",
      "Je nage le dos en semi-opposition avec un battement régulier. Ma tête est en auto-grandissement.",
      "Je nage la brasse avec une bonne synchronisation (bras puis jbs), en glisse (temps d’arrêt devant) et une bascule de la tête.",
      "Je nage le papillon de manière non disqualifiable (mes bras sortent de l’eau, mes ondulations sont synchrones).",
      "Je réalise un départ plongé (type compétition) avec une coulée de 7 m en ondulations (à partir du bassin).",
      "Je réalise des coulées dorsales et ventrales après un virage (3 m) en étant parfaitement en flèche.",
      "Je sais faire la coulée brasse.",
      "Je sais faire les virages du 100 4N + C & CD.",
      "Je sais faire du rétro.",
      "Je me déplace en godilles.",
    ],
  },
  {
    id: "dragon-argent", name: "Dragon Argent", objective: "Réaliser un 100 4N et un 200 NL en moins de 4’30",
    validation: "Validation du niveau pour entrer en Dragon Or",
    skills: [
      "Mon crawl est aligné (talons-fesse-épaule-tête sur la même ligne), coude haut avec la traction aquatique.",
      "Je nage le dos (aligné comme en crawl) en superposition et avec la traction aquatique.",
      "Ma brasse est très bien synchronisée, je jette mes bras devant.",
      "En papillon, mon bassin est à la surface, mes bras ne cherchent pas le fond.",
      "Mon départ est tonique et j’ai un bon temps de réaction.",
      "Mes reprises de nage après chaque coulée sont dans le bon timing.",
      "Je sais faire le départ dos.",
      "Je sais faire 15 m en apnée avec les palmes.",
      "Je sais nager avec un tuba.",
      "Je sais faire les virages du 100 4N + C + P + B et le regroupement.",
    ],
  },
  {
    id: "dragon-or", name: "Dragon Or", objective: "Réaliser un 200 4N et un 400 NL en moins de 8’00",
    validation: "Validation du niveau attendu en fin de Dragon Or",
    skills: [
      "Je suis aligné(e) dans toutes les nages.",
      "Ma brasse et mon papillon ont une vraie propulsion (ma nage se projette vers l’avant).",
      "Mon crawl et mon dos ont un effet « roulis » grâce aux hanches.",
      "J’ai un crawl efficace (40 CB sur 50 m).",
      "J’arrive à créer des accélérations.",
      "Je sais faire du papillon sur 50 m avec toujours mon bassin à la surface et respiration 2 temps (sur 25 m).",
      "Je maîtrise tous les virages avec de la vitesse.",
      "Je suis capable de faire 25 m en apnée avec des palmes.",
      "Je sais nager 20 min en crawl sans m’arrêter.",
      "Je sais réaliser un 400 4N où ma nage ne s’écroule pas.",
      "Je sais faire des virages culbutes avec un tuba.",
    ],
  },
];

const STATUS = [
  { id: "notEvaluated", label: "Non évalué", color: "#648091" },
  { id: "notAcquired", label: "Non acquis", color: "#EA6B5D" },
  { id: "learning", label: "En cours d’acquisition", color: "#E8B84B" },
  { id: "acquired", label: "Acquis", color: "#6FCF97" },
];
const BOOK_COLORS = {
  panel: "#0F3548", panelLight: "#14415A", border: "#1E5170", text: "#F3EFE2", textDim: "#9FC0D1",
  gold: "#E8B84B", green: "#6FCF97", red: "#EA6B5D", cyan: "#58D6C4", bgDeep: "#071A24",
};

function clone(value) { return JSON.parse(JSON.stringify(value)); }
function progressFor(child, levelId) { return child?.swimBook?.progress?.[levelId] || {}; }
function levelValidation(child, levelId) { return child?.swimBook?.validations?.[levelId] || null; }
function countAcquired(level, progress) { return level.skills.filter((_, i) => progress[String(i)]?.status === "acquired").length; }
function percentFor(level, progress) { return level.skills.length ? Math.round((countAcquired(level, progress) / level.skills.length) * 100) : 0; }
function dateText(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

function TridentIcon({ status = "notEvaluated", size = 22 }) {
  const color = STATUS.find((s) => s.id === status)?.color || STATUS[0].color;
  return <svg width={size} height={size} viewBox="0 0 24 28" aria-hidden="true" style={{ flex: "0 0 auto" }}>
    <path d="M12 2 9.1 8.2h5.8L12 2Z" fill={status === "acquired" ? color : "none"} stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
    <path d="M12 8.3V25m-1.8-14.7H9.1c-1.7 0-3.2-.9-4.1-2.3L3.7 5m6.5 5.3c.2 2.7-.8 4.6-2.8 6.4m6.4-6.4h1.1c1.7 0 3.2-.9 4.1-2.3L20.3 5m-6.5 5.3c-.2 2.7.8 4.6 2.8 6.4M9 25h6" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function StatusLegend() {
  return <div style={{ display: "flex", gap: 12, flexWrap: "wrap", color: BOOK_COLORS.textDim, fontSize: 11.5 }}>
    {STATUS.map((s) => <span key={s.id} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><TridentIcon status={s.id} size={15} />{s.label}</span>)}
  </div>;
}

function SkillStatusButtons({ status, onChange, disabled }) {
  return <div role="group" aria-label="État de la compétence" style={{ display: "flex", alignItems: "center", gap: 5 }}>
    {STATUS.map((s) => <button key={s.id} type="button" disabled={disabled} title={s.label} aria-label={s.label} aria-pressed={(status || "notEvaluated") === s.id}
      onClick={() => onChange(s.id)} style={{ width: 34, height: 34, display: "grid", placeItems: "center", borderRadius: 9, border: (status || "notEvaluated") === s.id ? `1px solid ${s.color}` : `1px solid ${BOOK_COLORS.border}`, background: (status || "notEvaluated") === s.id ? `${s.color}20` : "transparent", opacity: disabled ? 0.45 : 1, cursor: disabled ? "not-allowed" : "pointer", padding: 2 }}>
      <TridentIcon status={s.id} size={19} />
    </button>)}
  </div>;
}

function LevelHeading({ level, progress, validation }) {
  const acquired = countAcquired(level, progress);
  const percent = percentFor(level, progress);
  return <>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap" }}>
      <div>
        <div style={{ color: BOOK_COLORS.text, fontSize: 16, fontWeight: 800 }}>{level.name}</div>
        <div style={{ color: BOOK_COLORS.textDim, fontSize: 12, marginTop: 3 }}>{level.objective}</div>
      </div>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 5, color: validation ? BOOK_COLORS.green : BOOK_COLORS.gold, fontSize: 12, fontWeight: 700 }}>{validation && <TridentIcon status="acquired" size={17} />}{validation ? "Niveau validé" : `${acquired}/${level.skills.length} acquis`}</div>
    </div>
    <div style={{ height: 7, background: BOOK_COLORS.bgDeep, borderRadius: 99, overflow: "hidden", marginTop: 10 }}><div style={{ width: `${percent}%`, height: "100%", borderRadius: 99, background: percent === 100 ? BOOK_COLORS.cyan : BOOK_COLORS.gold, transition: "width .2s" }} /></div>
  </>;
}

function SkillRows({ level, child, editable = false, onStatusChange }) {
  const progress = progressFor(child, level.id);
  return <div style={{ display: "grid", gap: 7, marginTop: 12 }}>
    {level.skills.map((skill, index) => {
      const record = progress[String(index)] || {};
      const status = record.status || "notEvaluated";
      const statusInfo = STATUS.find((s) => s.id === status) || STATUS[0];
      return <div key={`${level.id}-${index}`} style={{ display: "grid", gridTemplateColumns: editable ? "minmax(0,1fr) auto" : "22px minmax(0,1fr) auto", alignItems: "center", gap: 9, padding: "9px 10px", borderRadius: 10, background: BOOK_COLORS.panelLight, border: `1px solid ${BOOK_COLORS.border}` }}>
        {!editable && <TridentIcon status={status} size={20} />}
        <div style={{ color: BOOK_COLORS.text, fontSize: 12.5, lineHeight: 1.45 }}>{skill}
          {!editable && record.updatedAt && <div style={{ color: BOOK_COLORS.textDim, fontSize: 10.5, marginTop: 3 }}>{statusInfo.label} · {dateText(record.updatedAt)}{record.updatedBy ? ` · ${record.updatedBy}` : ""}</div>}
        </div>
        {editable ? <SkillStatusButtons status={status} onChange={(next) => onStatusChange(level.id, String(index), next)} /> : <span style={{ color: statusInfo.color, fontSize: 10.5, fontWeight: 700, textAlign: "right", minWidth: 72 }}>{statusInfo.label}</span>}
      </div>;
    })}
  </div>;
}

function LevelCertification({ level, child, editable, onToggle }) {
  const progress = progressFor(child, level.id);
  const validation = levelValidation(child, level.id);
  const ready = countAcquired(level, progress) === level.skills.length;
  return <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", borderTop: `1px solid ${BOOK_COLORS.border}`, marginTop: 12, paddingTop: 12 }}>
    <div>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 6, color: validation ? BOOK_COLORS.green : BOOK_COLORS.gold, fontSize: 12, fontWeight: 700 }}>{validation && <TridentIcon status="acquired" size={18} />}{level.validation}</div>
      {validation && <div style={{ color: BOOK_COLORS.textDim, fontSize: 10.5, marginTop: 3 }}>Validé le {dateText(validation.validatedAt)}{validation.validatedBy ? ` · ${validation.validatedBy}` : ""}</div>}
    </div>
    {editable && <button type="button" disabled={!validation && !ready} onClick={() => onToggle(level.id)} style={{ border: `1px solid ${validation ? BOOK_COLORS.green : ready ? BOOK_COLORS.cyan : BOOK_COLORS.border}`, background: validation ? `${BOOK_COLORS.green}18` : ready ? `${BOOK_COLORS.cyan}18` : "transparent", color: validation ? BOOK_COLORS.green : ready ? BOOK_COLORS.cyan : BOOK_COLORS.textDim, borderRadius: 9, padding: "8px 11px", fontWeight: 700, fontSize: 11.5, cursor: !validation && !ready ? "not-allowed" : "pointer", opacity: !validation && !ready ? 0.55 : 1 }}>
      {validation ? "Retirer la validation" : "Valider le niveau"}
    </button>}
  </div>;
}

export function CarnetFamille({ child, bookData, bookError }) {
  const bookChild = { ...child, swimBook: bookData?.students?.[child.id] || {} };
  const totalSkills = SWIM_LEVELS.reduce((sum, level) => sum + level.skills.length, 0);
  const totalAcquired = SWIM_LEVELS.reduce((sum, level) => sum + countAcquired(level, progressFor(bookChild, level.id)), 0);
  const certified = SWIM_LEVELS.filter((level) => levelValidation(bookChild, level.id)).length;
  return <div style={{ display: "grid", gap: 12, maxWidth: 900 }}>
    {bookError && <section role="alert" style={{ background: BOOK_COLORS.panel, border: `1px solid ${BOOK_COLORS.red}`, borderRadius: 12, padding: 12, color: BOOK_COLORS.red, fontSize: 12.5 }}>Le carnet ne peut pas être lu dans Firebase. L’administrateur doit appliquer les règles Firestore mises à jour.</section>}
    <section style={{ background: BOOK_COLORS.panel, border: `1px solid ${BOOK_COLORS.border}`, borderRadius: 16, padding: 16 }}>
      <div style={{ color: BOOK_COLORS.text, fontSize: 17, fontWeight: 800 }}>Carnet de natation de {child.prenom}</div>
      <div style={{ color: BOOK_COLORS.textDim, fontSize: 12.5, marginTop: 4 }}>{totalAcquired} compétence(s) acquise(s) sur {totalSkills} · {certified} niveau(x) validé(s)</div>
      <div style={{ marginTop: 12 }}><StatusLegend /></div>
    </section>
    {SWIM_LEVELS.map((level, index) => {
      const progress = progressFor(bookChild, level.id);
      const validation = levelValidation(bookChild, level.id);
      return <details key={level.id} open={index === 0} style={{ background: BOOK_COLORS.panel, border: `1px solid ${validation ? BOOK_COLORS.green : BOOK_COLORS.border}`, borderRadius: 14, padding: 14 }}>
        <summary style={{ cursor: "pointer", listStyle: "none" }}><LevelHeading level={level} progress={progress} validation={validation} /></summary>
        <SkillRows level={level} child={bookChild} />
        <LevelCertification level={level} child={bookChild} />
      </details>;
    })}
  </div>;
}

export function CarnetEncadrant({ data, bookData, persistBook, bookError, me, allowedGroupIds }) {
  const [saveError, setSaveError] = useState("");
  const groups = allowedGroupIds ? data.groups.filter((group) => allowedGroupIds.includes(group.id)) : data.groups;
  const [groupId, setGroupId] = useState(groups[0]?.id || "");
  const visibleGroup = groups.find((group) => group.id === groupId) || groups[0];
  const children = visibleGroup ? data.children.filter((child) => child.groupId === visibleGroup.id) : [];
  const [childId, setChildId] = useState("");
  const [levelId, setLevelId] = useState(SWIM_LEVELS[0].id);
  const child = children.find((item) => item.id === childId) || children[0];
  const level = SWIM_LEVELS.find((item) => item.id === levelId) || SWIM_LEVELS[0];
  const educatorName = me ? `${me.prenom} ${me.nom}`.trim() : "Encadrant NEC";
  const bookChild = child ? { ...child, swimBook: bookData?.students?.[child.id] || {} } : null;

  const updateBook = async (childKey, updater) => {
    const next = clone(bookData || EMPTY_BOOK);
    const current = next.students[childKey] || {};
    next.students[childKey] = updater(current);
    setSaveError("");
    try { await persistBook(next); }
    catch { setSaveError("Enregistrement impossible. Vérifiez les règles Firestore du carnet puis réessayez."); }
  };
  const updateStatus = (targetLevelId, skillId, status) => {
    if (!child) return;
    updateBook(child.id, (book) => {
      const next = { ...book, progress: { ...(book.progress || {}) } };
      const levelProgress = { ...(next.progress[targetLevelId] || {}) };
      if (status === "notEvaluated") delete levelProgress[skillId];
      else levelProgress[skillId] = { status, updatedAt: Date.now(), updatedBy: educatorName, educatorId: me?.id || "" };
      next.progress[targetLevelId] = levelProgress;
      if (status !== "acquired" && next.validations?.[targetLevelId]) {
        next.validations = { ...(next.validations || {}) };
        delete next.validations[targetLevelId];
      }
      return next;
    });
  };
  const toggleValidation = (targetLevelId) => {
    if (!child) return;
    const targetLevel = SWIM_LEVELS.find((item) => item.id === targetLevelId);
    const current = bookChild?.swimBook?.validations?.[targetLevelId];
    if (!current && countAcquired(targetLevel, progressFor(bookChild, targetLevelId)) !== targetLevel.skills.length) return;
    updateBook(child.id, (book) => {
      const validations = { ...(book.validations || {}) };
      if (validations[targetLevelId]) delete validations[targetLevelId];
      else validations[targetLevelId] = { validatedAt: Date.now(), validatedBy: educatorName, educatorId: me?.id || "" };
      return { ...book, validations };
    });
  };

  if (!groups.length) return <section style={{ background: BOOK_COLORS.panel, border: `1px solid ${BOOK_COLORS.border}`, borderRadius: 16, padding: 16, color: BOOK_COLORS.textDim, fontSize: 13 }}>Aucun groupe ne vous est attribué. Contactez l’administrateur général pour accéder aux carnets.</section>;
  return <div style={{ display: "grid", gap: 12, maxWidth: 900 }}>
    {(bookError || saveError) && <section role="alert" style={{ background: BOOK_COLORS.panel, border: `1px solid ${BOOK_COLORS.red}`, borderRadius: 12, padding: 12, color: BOOK_COLORS.red, fontSize: 12.5 }}>{saveError || "Le carnet ne peut pas être lu dans Firebase. Appliquez les règles Firestore mises à jour."}</section>}
    <section style={{ background: BOOK_COLORS.panel, border: `1px solid ${BOOK_COLORS.border}`, borderRadius: 16, padding: 16 }}>
      <div style={{ color: BOOK_COLORS.text, fontSize: 17, fontWeight: 800 }}>Validation du carnet de natation</div>
      <div style={{ color: BOOK_COLORS.textDim, fontSize: 12.5, marginTop: 4, lineHeight: 1.5 }}>Choisissez un groupe, un nageur et le niveau travaillé. Les validations sont enregistrées avec la date et le nom de l’encadrant.</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 9, marginTop: 12 }}>
        <label style={{ color: BOOK_COLORS.textDim, fontSize: 11.5 }}>Groupe
          <select value={visibleGroup?.id || ""} onChange={(event) => { setGroupId(event.target.value); setChildId(""); }} style={{ display: "block", width: "100%", marginTop: 4, padding: 9, borderRadius: 9, border: `1px solid ${BOOK_COLORS.border}`, background: BOOK_COLORS.panelLight, color: BOOK_COLORS.text }}>
            {groups.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label style={{ color: BOOK_COLORS.textDim, fontSize: 11.5 }}>Nageur
          <select value={child?.id || ""} onChange={(event) => setChildId(event.target.value)} disabled={!children.length} style={{ display: "block", width: "100%", marginTop: 4, padding: 9, borderRadius: 9, border: `1px solid ${BOOK_COLORS.border}`, background: BOOK_COLORS.panelLight, color: BOOK_COLORS.text }}>
            {children.map((item) => <option key={item.id} value={item.id}>{item.prenom} {item.nom}</option>)}
          </select>
        </label>
        <label style={{ color: BOOK_COLORS.textDim, fontSize: 11.5 }}>Niveau travaillé
          <select value={level.id} onChange={(event) => setLevelId(event.target.value)} style={{ display: "block", width: "100%", marginTop: 4, padding: 9, borderRadius: 9, border: `1px solid ${BOOK_COLORS.border}`, background: BOOK_COLORS.panelLight, color: BOOK_COLORS.text }}>
            {SWIM_LEVELS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
      </div>
    </section>
    {!children.length && <section style={{ background: BOOK_COLORS.panel, border: `1px solid ${BOOK_COLORS.border}`, borderRadius: 16, padding: 16, color: BOOK_COLORS.textDim, fontSize: 13 }}>Aucun nageur n’est actuellement rattaché à ce groupe.</section>}
    {bookChild && <section style={{ background: BOOK_COLORS.panel, border: `1px solid ${BOOK_COLORS.border}`, borderRadius: 16, padding: 16 }}>
      <LevelHeading level={level} progress={progressFor(bookChild, level.id)} validation={levelValidation(bookChild, level.id)} />
      <div style={{ marginTop: 10 }}><StatusLegend /></div>
      <SkillRows level={level} child={bookChild} editable onStatusChange={updateStatus} />
      <LevelCertification level={level} child={bookChild} editable onToggle={toggleValidation} />
      <div style={{ color: BOOK_COLORS.textDim, fontSize: 10.5, marginTop: 9 }}>La validation finale du niveau devient disponible lorsque toutes ses compétences sont marquées « Acquis ».</div>
    </section>}
  </div>;
}
