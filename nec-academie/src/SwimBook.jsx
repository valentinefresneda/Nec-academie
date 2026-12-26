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
    id: "jardin-aquatique", name: "Jardin Aquatique", entry: "Aucun", objective: "Se déplacer sur 15 m sans appui et sans équipement",
    validation: "Validation du niveau pour entrer en Boutchou",
    skills: [
      "Je mets la tête sous l’eau pendant 3 s.",
      "Je fais l’étoile de mer sur le ventre et sur le dos (avec appuis au mur) pendant 3 s.",
      "Je passe sous différents objets (perche, tapis…).",
      "Je suis capable de reconnaître des couleurs sous l’eau.",
      "Je fais un saut bouteille pour entrer dans l’eau.",
      "Je fais la boule pendant 5 s en lâchant le mur.",
      "Je vais chercher des objets au fond de l’eau (avec la perche à 1,20 m de profondeur).",
      "Je lâche le mur pendant 15 m.",
    ],
  },
  {
    id: "boutchou", name: "Boutchou", entry: "Se déplacer sur 15 m sans appuis et sans équipements", objective: "Se déplacer sur 25 m sur le ventre ou sur le dos",
    validation: "Validation du niveau pour entrer en Dragon Blanc",
    skills: [
      "Je nage sur le dos 25 m sans aide, sans équipement.",
      "Je nage sur le ventre 15 m sans aide, sans équipement.",
      "Je fais l’étoile de mer sur le ventre et sur le dos (sans appuis au mur) pendant 5 s, en ayant tête, épaule, bassin et pieds à la surface.",
      "Je réalise 10 m en 2 fois de la position ventrale à dorsale ou inversement (sans appuis au mur).",
      "Je fais des bulles dans l’eau lorsque je me déplace.",
      "Je vais en plongeon canard toucher le fond du bassin avec à la main (1 m).",
      "Je fais une bombe du plot.",
      "Je fais un saut bouteille avec une remontée passive (sans action motrice des bras et des jambes).",
      "Je maîtrise les différents déséquilibres : chute et bascule avant/arrière.",
    ],
  },
  {
    id: "dragon-blanc", name: "Dragon Blanc", entry: "Réaliser 25 m sur le dos ou sur le ventre", objective: "Savoir nager 50 m en crawl et dos dans une nage codifiée",
    validation: "Validation du niveau pour entrer en Dragon Jaune",
    skills: [
      "Je nage le dos avec la tête fixe, dans le prolongement de mon corps, avec les bras qui ne s’arrêtent pas aux cuisses.",
      "Je nage le crawl avec la tête fixe dans le prolongement de mon corps et avec la respiration latérale.",
      "Je maîtrise les différents déséquilibres : roulade arrière/avant (dans l’axe).",
      "Je sais faire 25 m (sur le ventre et sur le dos) en jambes avec la planche en étant aligné(e) (tête-épaule-fesse-talon sur la même ligne).",
      "Mes battements partent des hanches (les genoux ne sortent pas de l’eau).",
      "Après une poussée au mur, je reste aligné(e) en flèche pendant 2 s (sur le ventre et sur le dos).",
      "Je plonge en flèche.",
      "J’arrive à passer d’une flèche ventrale à dorsale sans déformation de la position.",
      "Je sais tenir 10 à 15 s en apnée (statique).",
    ],
  },
  {
    id: "dragon-jaune", name: "Dragon Jaune", entry: "Réaliser 50 m en crawl et dos dans une nage codifiée", objective: "Savoir nager 3 nages (brasse, crawl et dos)",
    validation: "Validation du niveau pour entrer en Dragon Rouge",
    skills: [
      "Je nage le dos avec ma tête dans le prolongement des épaules et mes bras en opposition.",
      "Je nage le crawl avec la respiration latérale (avec une oreille dans l’eau), 3 temps.",
      "Je plonge du plot et réalise une coulée passive en flèche (5 m).",
      "Je réalise des poussées du mur en étant en flèche (coulée passive de 3 m).",
      "Je sais tenir 15 à 20 s en apnée (statique).",
      "Je pars en flèche sous l’eau et réalise une coulée en ondulation (5 m).",
      "Je nage en crawl puis je réalise un virage culbute en repartant sur le dos (coulée passive D : 3 m).",
      "Je nage la brasse avec un ciseau symétrique et une traction de bras jusqu’à la poitrine.",
      "Je réalise une rotation avant à partir d’une position accroupie au bord.",
      "Je nage 25 m en crawl polo (avec et sans un ballon entre les mains).",
      "Je sais rentrer dans l’eau en position flèche (avant et arrière) grâce à une bascule sur la grande planche.",
    ],
  },
  {
    id: "dragon-rouge", name: "Dragon Rouge", entry: "Réaliser 100 m 3 nages dans des nages codifiées (crawl, dos, brasse)", objective: "Savoir nager les 4 nages et 200 NL en 4’30",
    validation: "Validation du niveau pour entrer en Dragon Argent",
    skills: [
      "Je nage le crawl en auto-grandissement avec la respiration latérale (avec un œil dans l’eau) et ma main se trouve toujours sous mon coude dans l’eau.",
      "Je nage le dos avec la main en bas qui sort quand la main en haut commence à tirer, avec un battement régulier. Ma tête est en auto-grandissement et mes bras ne collent pas mes oreilles.",
      "Je nage la brasse en glisse (temps d’arrêt devant de 3 s) et une bascule de la tête. Mes genoux se regardent et sont orientés vers l’arrière, emmenant mes talons au niveau de mes hanches.",
      "Je nage le papillon de manière non disqualifiable (mes bras sortent de l’eau, mes ondulations sont synchrones) et lors de la respiration la tête bascule avant les bras.",
      "Je réalise un départ plongé (type compétition : avec 2 mains sur le plot) sous les ordres du juge-arbitre avec une coulée de 10 m en ondulations (à la tête).",
      "Sur un 100 CD, je réalise les virages avec des coulées de 7 m (ventrales) et 5 m (dorsales).",
      "Je sais faire la coulée brasse.",
      "Je sais faire les virages du 100 4N (non disqualifiable) ainsi que les virages C/C et D/D.",
      "Je sais faire du rétro (30 s statique avec les mains hors de l’eau).",
      "Je suis capable de faire 4 × 25 m avec 4 godilles différentes (ventre et dos compris).",
      "Je sais nager avec un tuba.",
    ],
  },
  {
    id: "dragon-argent", name: "Dragon Argent", entry: "Réaliser un 100 4N et un 200 NL en moins de 4’30", objective: "Savoir nager 200 4N et 400 NL en 8’00",
    validation: "Validation du niveau pour entrer en Dragon Or",
    skills: [
      "Mon crawl est aligné (talons-fesse-épaule-tête sur la même ligne), avec un retour de bras coude haut (90°) avec la traction aquatique (main au-dessous du coude). Ma tête reste fixe lorsque je ne respire pas.",
      "Je nage le dos (aligné comme en crawl) en superposition et avec la traction aquatique (coude vers le fond).",
      "Ma brasse est très bien synchronisée, avec un temps d’arrêt. Mon ciseau est orienté vers l’arrière et mes fesses sont à la surface.",
      "En papillon, mes bras ne cherchent pas le fond. Je possède 2 ondulations par cycle de bras : ondulations lorsque les mains sortent et rentrent dans l’eau.",
      "Je sais plonger à 2,50 m au-dessus d’un tapis.",
      "Je sais faire 4 × 50 m crawl sans respirer à la reprise de nage (avec 4 ondulations/coulée).",
      "Je sais faire le départ dos (en plongeant bien vers l’arrière).",
      "Je sais faire 15 m en apnée avec les palmes.",
      "Je sais nager et faire un virage culbute avec un tuba.",
      "Je sais faire tous les virages (y compris le Dragon Blanc avec culbute arrière) en me regroupant au mur (toucher et avoir un genou poitrine lorsque les pieds arrivent au mur).",
      "Je sais faire le dauphin arrière en continu (dans l’eau).",
      "Je sais faire 25 m maximum à partir d’un départ plongé suivi d’une coulée de 15 m.",
    ],
  },
  {
    id: "dragon-or", name: "Dragon Or", entry: "Réaliser un 200 4N et un 400 NL en moins de 8’00", objective: "Savoir nager un 400 NL en 7’30 avec 2 ondulations par virage et un 200 4N avec 5 m de coulée",
    validation: "Validation du niveau attendu en fin de Dragon Or",
    skills: [
      "Je sais nager le crawl et le dos avec la tête dans le prolongement du corps, en amplitude, en accélérant la fin des poussées pour trouver de la propulsion.",
      "En brasse, je jette mes bras vers l’avant et ma tête est dans mes bras. J’ai une nage propulsive qui me permet de réaliser entre 20 à 25 coups de bras sur 25 m (en partant dans l’eau).",
      "Je sais faire un 200 4N avec 5 m de coulée à chaque mur.",
      "J’ai un crawl efficace (score 130 max propuls => tpsx2+CB : sur 50 m).",
      "J’arrive à créer des accélérations (avoir un tempo à 1,2 sur 25 m).",
      "Je sais faire du papillon sur 50 m avec toujours mon bassin à la surface et respiration 2 temps (sur au moins 25 m).",
      "En papillon, j’ai le bassin à la surface avec les coudes au-dessus des mains lors de la prise d’appuis.",
      "Je suis capable de faire 25 m en apnée avec des palmes (sur le ventre) et 15 m (sur le dos sans pince-nez).",
      "Je sais nager 20 min en crawl sans m’arrêter (en 3 temps pendant au moins 5 min).",
      "Je sais nager un 400 4N avec tous les virages (non disqualifiable).",
      "Je suis capable de raconter ma course pendant 30 s (en donnant un point positif et 1 point négatif).",
      "Je sais réaliser un salto avant du plot et un dauphin arrière du plot (ou salto arrière).",
    ],
  },
];

const STATUS = [
  { id: "notEvaluated", label: "Non évalué", color: "#648091" },
  { id: "notAcquired", label: "Non acquis", color: "#EA6B5D" },
  { id: "learning", label: "En cours d’acquisition", color: "#E8B84B" },
  { id: "acquired", label: "Acquis", color: "#6FCF97" },
];
const TOTAL_SKILLS = SWIM_LEVELS.reduce((total, level) => total + level.skills.length, 0);
const BOOK_COLORS = {
  panel: "#0F3548", panelLight: "#14415A", border: "#1E5170", text: "#F3EFE2", textDim: "#9FC0D1",
  gold: "#E8B84B", green: "#6FCF97", red: "#EA6B5D", cyan: "#58D6C4", bgDeep: "#071A24",
};

function clone(value) { return JSON.parse(JSON.stringify(value)); }
function progressFor(child, levelId) { return child?.swimBook?.progress?.[levelId] || {}; }
function levelValidation(child, levelId) { return child?.swimBook?.validations?.[levelId] || null; }
function countAcquired(level, progress) { return level.skills.filter((_, i) => progress[String(i)]?.status === "acquired").length; }
function percentFor(level, progress) { return level.skills.length ? Math.round((countAcquired(level, progress) / level.skills.length) * 100) : 0; }
function attachBook(child, bookData) { return { ...child, swimBook: bookData?.students?.[child.id] || {} }; }
function acquiredForChild(child) {
  return SWIM_LEVELS.reduce((total, level) => total + countAcquired(level, progressFor(child, level.id)), 0);
}
function certifiedForChild(child) {
  return SWIM_LEVELS.filter((level) => levelValidation(child, level.id)).length;
}
function statusCountsForChild(child) {
  const counts = Object.fromEntries(STATUS.map((status) => [status.id, 0]));
  SWIM_LEVELS.forEach((level) => level.skills.forEach((_, index) => {
    const status = progressFor(child, level.id)[String(index)]?.status || "notEvaluated";
    counts[STATUS.some((item) => item.id === status) ? status : "notEvaluated"] += 1;
  }));
  return counts;
}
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
        <div style={{ color: BOOK_COLORS.textDim, fontSize: 11.5, marginTop: 3 }}>Niveau d’entrée : {level.entry}</div>
        <div style={{ color: BOOK_COLORS.textDim, fontSize: 11.5, marginTop: 2 }}>Objectif de sortie : {level.objective}</div>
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
  const totalSkills = TOTAL_SKILLS;
  const totalAcquired = SWIM_LEVELS.reduce((sum, level) => sum + countAcquired(level, progressFor(bookChild, level.id)), 0);
  const certified = SWIM_LEVELS.filter((level) => levelValidation(bookChild, level.id)).length;
  const statusCounts = statusCountsForChild(bookChild);
  return <div style={{ display: "grid", gap: 12, maxWidth: 900 }}>
    {bookError && <section role="alert" style={{ background: BOOK_COLORS.panel, border: `1px solid ${BOOK_COLORS.red}`, borderRadius: 12, padding: 12, color: BOOK_COLORS.red, fontSize: 12.5 }}>Le carnet ne peut pas être lu dans Firebase. L’administrateur doit appliquer les règles Firestore mises à jour.</section>}
    <section style={{ background: BOOK_COLORS.panel, border: `1px solid ${BOOK_COLORS.border}`, borderRadius: 16, padding: 16 }}>
      <div style={{ color: BOOK_COLORS.text, fontSize: 17, fontWeight: 800 }}>Carnet de natation de {child.prenom}</div>
      <div style={{ color: BOOK_COLORS.textDim, fontSize: 12.5, marginTop: 4 }}>{totalAcquired} compétence(s) acquise(s) sur {totalSkills} · {certified} niveau(x) validé(s)</div>
      <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 10, fontSize: 11 }}>
        <span style={{ color: BOOK_COLORS.green }}>{statusCounts.acquired} acquise(s)</span><span style={{ color: BOOK_COLORS.gold }}>{statusCounts.learning} en cours</span><span style={{ color: BOOK_COLORS.red }}>{statusCounts.notAcquired} non acquise(s)</span><span style={{ color: BOOK_COLORS.textDim }}>{statusCounts.notEvaluated} non évaluée(s)</span>
      </div>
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
  const [view, setView] = useState("evaluate");
  const [search, setSearch] = useState("");
  const groups = allowedGroupIds ? data.groups.filter((group) => allowedGroupIds.includes(group.id)) : data.groups;
  const allVisibleChildren = data.children.filter((item) => groups.some((group) => group.id === item.groupId));
  const [groupId, setGroupId] = useState(groups[0]?.id || "");
  const visibleGroup = groups.find((group) => group.id === groupId) || groups[0];
  const children = visibleGroup ? data.children.filter((child) => child.groupId === visibleGroup.id) : [];
  const [childId, setChildId] = useState("");
  const [levelId, setLevelId] = useState(SWIM_LEVELS[0].id);
  const child = children.find((item) => item.id === childId) || children[0];
  const level = SWIM_LEVELS.find((item) => item.id === levelId) || SWIM_LEVELS[0];
  const educatorName = me ? `${me.prenom} ${me.nom}`.trim() : "Encadrant NEC";
  const bookChild = child ? attachBook(child, bookData) : null;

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

  const errorNotice = (bookError || saveError) && <section role="alert" style={{ background: BOOK_COLORS.panel, border: `1px solid ${BOOK_COLORS.red}`, borderRadius: 12, padding: 12, color: BOOK_COLORS.red, fontSize: 12.5 }}>{saveError || "Le carnet ne peut pas être lu dans Firebase. Appliquez les règles Firestore mises à jour."}</section>;
  const normalizedSearch = search.trim().toLocaleLowerCase("fr");
  const summaryChildren = allVisibleChildren.filter((item) => `${item.prenom} ${item.nom} ${data.groups.find((g) => g.id === item.groupId)?.name || ""}`.toLocaleLowerCase("fr").includes(normalizedSearch));
  const allAcquired = allVisibleChildren.reduce((total, item) => total + acquiredForChild(attachBook(item, bookData)), 0);
  const allCertified = allVisibleChildren.reduce((total, item) => total + certifiedForChild(attachBook(item, bookData)), 0);
  const allStatusCounts = allVisibleChildren.reduce((totals, item) => {
    const counts = statusCountsForChild(attachBook(item, bookData));
    Object.keys(totals).forEach((status) => { totals[status] += counts[status]; });
    return totals;
  }, Object.fromEntries(STATUS.map((status) => [status.id, 0])));

  if (view === "summary") return <div style={{ display: "grid", gap: 12, maxWidth: 1100 }}>
    {errorNotice}
    <section style={{ background: BOOK_COLORS.panel, border: `1px solid ${BOOK_COLORS.border}`, borderRadius: 16, padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center", flexWrap: "wrap" }}><div style={{ color: BOOK_COLORS.text, fontSize: 17, fontWeight: 800 }}>Récapitulatif général des carnets</div><button type="button" onClick={() => setView("evaluate")} style={{ border: `1px solid ${BOOK_COLORS.border}`, background: "transparent", color: BOOK_COLORS.cyan, borderRadius: 8, padding: "7px 10px", fontSize: 11.5, cursor: "pointer" }}>← Évaluer un enfant</button></div>
      <div style={{ color: BOOK_COLORS.textDim, fontSize: 12.5, marginTop: 4 }}>Vue de tous les nageurs des groupes auxquels vous avez accès. Chaque enfant peut progresser dans les sept niveaux, sans attendre la validation du niveau précédent.</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
        <span style={{ background: BOOK_COLORS.panelLight, borderRadius: 9, padding: "8px 11px", color: BOOK_COLORS.text, fontSize: 12 }}>{allVisibleChildren.length} nageur(s)</span>
        <span style={{ background: BOOK_COLORS.panelLight, borderRadius: 9, padding: "8px 11px", color: BOOK_COLORS.green, fontSize: 12 }}>{allStatusCounts.acquired} compétence(s) acquise(s)</span>
        <span style={{ background: BOOK_COLORS.panelLight, borderRadius: 9, padding: "8px 11px", color: BOOK_COLORS.gold, fontSize: 12 }}>{allStatusCounts.learning} en cours</span>
        <span style={{ background: BOOK_COLORS.panelLight, borderRadius: 9, padding: "8px 11px", color: BOOK_COLORS.red, fontSize: 12 }}>{allStatusCounts.notAcquired} non acquise(s)</span>
        <span style={{ background: BOOK_COLORS.panelLight, borderRadius: 9, padding: "8px 11px", color: BOOK_COLORS.textDim, fontSize: 12 }}>{allStatusCounts.notEvaluated} non évaluée(s)</span>
        <span style={{ background: BOOK_COLORS.panelLight, borderRadius: 9, padding: "8px 11px", color: BOOK_COLORS.green, fontSize: 12 }}>{allCertified} niveau(x) validé(s)</span>
      </div>
      <label style={{ display: "block", color: BOOK_COLORS.textDim, fontSize: 11.5, marginTop: 12 }}>Rechercher un nageur
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Prénom, nom ou groupe" style={{ display: "block", width: "100%", maxWidth: 420, marginTop: 4, padding: 9, borderRadius: 9, border: `1px solid ${BOOK_COLORS.border}`, background: BOOK_COLORS.panelLight, color: BOOK_COLORS.text }} />
      </label>
    </section>
    {!summaryChildren.length && <section style={{ background: BOOK_COLORS.panel, border: `1px solid ${BOOK_COLORS.border}`, borderRadius: 14, padding: 16, color: BOOK_COLORS.textDim, fontSize: 13 }}>Aucun nageur ne correspond à cette recherche.</section>}
    {summaryChildren.map((item) => {
      const student = attachBook(item, bookData);
      const group = data.groups.find((g) => g.id === item.groupId);
      const acquired = acquiredForChild(student);
      const certified = certifiedForChild(student);
      const counts = statusCountsForChild(student);
      return <section key={item.id} style={{ background: BOOK_COLORS.panel, border: `1px solid ${BOOK_COLORS.border}`, borderRadius: 14, padding: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div><div style={{ color: BOOK_COLORS.text, fontSize: 15, fontWeight: 800 }}>{item.prenom} {item.nom}</div><div style={{ color: BOOK_COLORS.textDim, fontSize: 11.5, marginTop: 3 }}>Groupe {group?.name || "—"}</div></div>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap", color: BOOK_COLORS.text, fontSize: 11.5 }}><span>{acquired}/{TOTAL_SKILLS} acquise(s)</span><span style={{ color: BOOK_COLORS.gold }}>{counts.learning} en cours</span><span style={{ color: BOOK_COLORS.red }}>{counts.notAcquired} non acquise(s)</span><span style={{ color: BOOK_COLORS.textDim }}>{counts.notEvaluated} non évaluée(s)</span><span style={{ color: BOOK_COLORS.green }}>{certified}/{SWIM_LEVELS.length} niveaux validés</span></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))", gap: 7, marginTop: 12 }}>
          {SWIM_LEVELS.map((level) => {
            const progress = progressFor(student, level.id);
            const validation = levelValidation(student, level.id);
            const count = countAcquired(level, progress);
            const pct = percentFor(level, progress);
            return <div key={level.id} style={{ background: BOOK_COLORS.panelLight, border: `1px solid ${validation ? BOOK_COLORS.green : BOOK_COLORS.border}`, borderRadius: 10, padding: 9 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 5, alignItems: "center" }}><span style={{ color: BOOK_COLORS.text, fontSize: 11, fontWeight: 700 }}>{level.name}</span>{validation && <TridentIcon status="acquired" size={15} />}</div>
              <div style={{ color: validation ? BOOK_COLORS.green : BOOK_COLORS.textDim, fontSize: 10.5, marginTop: 4 }}>{count}/{level.skills.length} acquis{validation ? " · validé" : ""}</div>
              <div style={{ height: 4, background: BOOK_COLORS.bgDeep, borderRadius: 9, marginTop: 6, overflow: "hidden" }}><div style={{ width: `${pct}%`, height: "100%", background: validation ? BOOK_COLORS.green : BOOK_COLORS.gold }} /></div>
            </div>;
          })}
        </div>
        <details style={{ marginTop: 10, borderTop: `1px solid ${BOOK_COLORS.border}`, paddingTop: 9 }}>
          <summary style={{ color: BOOK_COLORS.cyan, fontSize: 11.5, cursor: "pointer" }}>Afficher le détail des compétences et de leurs validations</summary>
          <div style={{ display: "grid", gap: 7, marginTop: 9 }}>
            {SWIM_LEVELS.map((level) => {
              const progress = progressFor(student, level.id);
              const validation = levelValidation(student, level.id);
              return <details key={level.id} style={{ background: BOOK_COLORS.panelLight, borderRadius: 9, padding: 9 }}>
                <summary style={{ color: BOOK_COLORS.text, fontSize: 11.5, cursor: "pointer" }}>{level.name} · {countAcquired(level, progress)}/{level.skills.length} acquis{validation ? " · niveau validé" : ""}{validation && <TridentIcon status="acquired" size={14} />}</summary>
                <div style={{ display: "grid", gap: 5, marginTop: 8 }}>
                  {level.skills.map((skill, index) => {
                    const record = progress[String(index)] || {};
                    const status = STATUS.find((entry) => entry.id === record.status) || STATUS[0];
                    return <div key={`${level.id}-${index}`} style={{ display: "grid", gridTemplateColumns: "20px minmax(0,1fr) auto", alignItems: "center", gap: 7, borderTop: `1px solid ${BOOK_COLORS.border}`, paddingTop: 6 }}>
                      <TridentIcon status={status.id} size={16} />
                      <span style={{ color: BOOK_COLORS.text, fontSize: 10.5, lineHeight: 1.4 }}>{skill}{record.updatedAt && <span style={{ color: BOOK_COLORS.textDim }}> · {dateText(record.updatedAt)}{record.updatedBy ? ` · ${record.updatedBy}` : ""}</span>}</span>
                      <span style={{ color: status.color, fontSize: 9.5, whiteSpace: "nowrap" }}>{status.label}</span>
                    </div>;
                  })}
                </div>
              </details>;
            })}
          </div>
        </details>
        <button type="button" onClick={() => { setGroupId(item.groupId); setChildId(item.id); setView("evaluate"); }} style={{ marginTop: 10, border: `1px solid ${BOOK_COLORS.border}`, background: "transparent", color: BOOK_COLORS.cyan, borderRadius: 8, padding: "7px 10px", fontSize: 11.5, cursor: "pointer" }}>Ouvrir le carnet de cet enfant</button>
      </section>;
    })}
  </div>;

  return <div style={{ display: "grid", gap: 12, maxWidth: 900 }}>
    {errorNotice}
    <section style={{ background: BOOK_COLORS.panel, border: `1px solid ${BOOK_COLORS.border}`, borderRadius: 16, padding: 16 }}>
      <div style={{ color: BOOK_COLORS.text, fontSize: 17, fontWeight: 800 }}>Validation du carnet de natation</div>
      <div style={{ color: BOOK_COLORS.textDim, fontSize: 12.5, marginTop: 4, lineHeight: 1.5 }}>Chaque enfant peut progresser dans chacun des sept niveaux, sans attendre la validation des niveaux précédents. Les validations enregistrent la date et le nom de l’encadrant.</div>
      <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 11 }}>
        <button type="button" onClick={() => setView("evaluate")} aria-pressed={view === "evaluate"} style={{ border: `1px solid ${view === "evaluate" ? BOOK_COLORS.cyan : BOOK_COLORS.border}`, background: view === "evaluate" ? `${BOOK_COLORS.cyan}18` : "transparent", color: BOOK_COLORS.text, borderRadius: 8, padding: "8px 10px", fontSize: 11.5, cursor: "pointer" }}>Évaluer un enfant</button>
        <button type="button" onClick={() => setView("summary")} aria-pressed={view === "summary"} style={{ border: `1px solid ${view === "summary" ? BOOK_COLORS.cyan : BOOK_COLORS.border}`, background: view === "summary" ? `${BOOK_COLORS.cyan}18` : "transparent", color: BOOK_COLORS.text, borderRadius: 8, padding: "8px 10px", fontSize: 11.5, cursor: "pointer" }}>Récapitulatif général</button>
      </div>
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
      {bookChild && <div style={{ marginTop: 13 }}>
        <div style={{ color: BOOK_COLORS.textDim, fontSize: 11, marginBottom: 7 }}>Accès direct à tous les niveaux — aucune étape n’est bloquée :</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(112px, 1fr))", gap: 6 }}>
          {SWIM_LEVELS.map((item) => {
            const progress = progressFor(bookChild, item.id);
            const validation = levelValidation(bookChild, item.id);
            return <button key={item.id} type="button" onClick={() => setLevelId(item.id)} aria-pressed={level.id === item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 4, border: `1px solid ${level.id === item.id ? BOOK_COLORS.cyan : validation ? BOOK_COLORS.green : BOOK_COLORS.border}`, background: level.id === item.id ? `${BOOK_COLORS.cyan}18` : BOOK_COLORS.panelLight, color: BOOK_COLORS.text, borderRadius: 8, padding: "7px 8px", fontSize: 10.5, cursor: "pointer" }}><span>{item.name}<br /><span style={{ color: BOOK_COLORS.textDim }}>{countAcquired(item, progress)}/{item.skills.length}</span></span>{validation && <TridentIcon status="acquired" size={15} />}</button>;
          })}
        </div>
      </div>}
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
