/**
 * Logique métier pure (aucune dépendance à React ni au navigateur).
 */
import { DEFAULT_ROLES, NIGHT_ORDER, WOLF_GROUP, WOLF_KEYS, DEFAULT_TIMER_DURATION } from "./defaults";
import { uid } from "./utils";

/* ---------- État initial ---------- */

export function createDefaultRoles() {
  return DEFAULT_ROLES.map((r) => ({
    id: `role_${r.key}`,
    key: r.key,
    name: r.name,
    team: r.team,
    instruction: r.instruction,
    count: 1,
    isDefault: true,
  }));
}

export function createInitialNight() {
  return { number: 1, stepIndex: 0, phase: "night" }; // phase: night | day
}

export function createInitialTimer() {
  return {
    duration: DEFAULT_TIMER_DURATION, // secondes
    status: "idle", // idle | running | paused | finished
    endAt: null, // timestamp (ms) de fin quand running
    remainingMs: DEFAULT_TIMER_DURATION * 1000, // quand paused / idle
  };
}

export function createInitialState() {
  return {
    players: [],
    roles: createDefaultRoles(),
    assignments: {}, // { [playerId]: roleId }
    distributionValidated: false,
    night: createInitialNight(),
    history: [],
    notes: {}, // { [nightNumber]: { [stepKey]: texte } }
    timer: createInitialTimer(),
  };
}

/* ---------- Validation des données chargées ---------- */

const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

export function sanitizeState(data) {
  const base = createInitialState();
  if (!isObj(data)) return base;

  const players = Array.isArray(data.players)
    ? data.players
        .filter((p) => isObj(p) && typeof p.id === "string" && typeof p.name === "string")
        .map((p) => ({ ...p, eliminated: !!p.eliminated }))
    : base.players;

  const roles = Array.isArray(data.roles)
    ? data.roles
        .filter((r) => isObj(r) && typeof r.id === "string" && typeof r.name === "string")
        .map((r) => ({
          id: r.id,
          key: typeof r.key === "string" ? r.key : null,
          name: r.name,
          team: r.team || "village",
          instruction: typeof r.instruction === "string" ? r.instruction : "",
          count: Number.isFinite(r.count) ? Math.max(0, Math.min(99, Math.floor(r.count))) : 1,
          isDefault: !!r.isDefault,
        }))
    : base.roles;

  const playerIds = new Set(players.map((p) => p.id));
  const roleIds = new Set(roles.map((r) => r.id));
  const assignments = {};
  if (isObj(data.assignments)) {
    for (const [pid, rid] of Object.entries(data.assignments)) {
      if (playerIds.has(pid) && roleIds.has(rid)) assignments[pid] = rid;
    }
  }

  const n = isObj(data.night) ? data.night : {};
  const night = {
    number: Number.isInteger(n.number) && n.number > 0 ? n.number : 1,
    stepIndex: Number.isInteger(n.stepIndex) && n.stepIndex >= 0 ? n.stepIndex : 0,
    phase: n.phase === "day" ? "day" : "night",
  };

  const t = isObj(data.timer) ? data.timer : {};
  const duration = Number.isFinite(t.duration) && t.duration >= 5 ? Math.min(3600, t.duration) : DEFAULT_TIMER_DURATION;
  const status = ["idle", "running", "paused", "finished"].includes(t.status) ? t.status : "idle";
  const timer = {
    duration,
    status,
    endAt: status === "running" && Number.isFinite(t.endAt) ? t.endAt : null,
    remainingMs: Number.isFinite(t.remainingMs) ? Math.max(0, t.remainingMs) : duration * 1000,
  };
  if (timer.status === "running" && !timer.endAt) timer.status = "idle";

  return {
    players,
    roles,
    assignments,
    distributionValidated: !!data.distributionValidated,
    night,
    history: Array.isArray(data.history) ? data.history.filter(isObj) : [],
    notes: sanitizeNotes(data.notes),
    timer,
  };
}

function sanitizeNotes(raw) {
  const notes = {};
  if (!isObj(raw)) return notes;
  for (const [night, byStep] of Object.entries(raw)) {
    if (!isObj(byStep)) continue;
    for (const [key, text] of Object.entries(byStep)) {
      if (typeof text === "string") (notes[night] ||= {})[key] = text;
    }
  }
  return notes;
}

/* ---------- Sélecteurs ---------- */

/** Nombre d'exemplaires déjà attribués pour chaque rôle. */
export function countAssigned(assignments) {
  const used = {};
  for (const rid of Object.values(assignments)) used[rid] = (used[rid] || 0) + 1;
  return used;
}

export function totalRoleCards(roles) {
  return roles.reduce((sum, r) => sum + (r.count || 0), 0);
}

/** Vérifie qu'un rôle peut encore être donné à ce joueur. */
export function canAssign(state, playerId, roleId) {
  const role = state.roles.find((r) => r.id === roleId);
  if (!role) return false;
  if (state.assignments[playerId] === roleId) return true;
  const used = countAssigned(state.assignments)[roleId] || 0;
  return used < role.count;
}

/**
 * Construit la séquence de la nuit à partir des affectations réelles.
 * Les rôles absents sont ignorés ; les loups sont regroupés en une étape.
 */
export function buildNightSteps(players, roles, assignments) {
  const playersByRoleKey = {};
  const roleByKey = {};
  for (const role of roles) if (role.key) roleByKey[role.key] = role;

  for (const player of players) {
    if (player.eliminated) continue;
    const role = roles.find((r) => r.id === assignments[player.id]);
    if (!role || !role.key) continue;
    (playersByRoleKey[role.key] ||= []).push(player);
  }

  const steps = [];
  for (const keys of NIGHT_ORDER) {
    const isWolfGroup = keys === WOLF_KEYS;
    const members = keys
      .filter((k) => playersByRoleKey[k]?.length)
      .map((k) => ({ role: roleByKey[k], players: playersByRoleKey[k] }));
    if (!members.length) continue;

    if (isWolfGroup) {
      steps.push({
        key: WOLF_GROUP.key,
        name: WOLF_GROUP.name,
        team: "loup",
        instruction: WOLF_GROUP.instruction,
        groups: members,
      });
    } else {
      const { role } = members[0];
      steps.push({
        key: role.key,
        name: role.name,
        team: role.team,
        instruction: role.instruction,
        groups: members,
      });
    }
  }
  return steps;
}

/** Distribue aléatoirement les cartes restantes aux joueurs sans rôle. */
export function randomFill(players, roles, assignments) {
  const used = countAssigned(assignments);
  const pool = [];
  for (const role of roles) {
    const left = role.count - (used[role.id] || 0);
    for (let i = 0; i < left; i++) pool.push(role.id);
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const next = { ...assignments };
  for (const p of players) {
    if (next[p.id]) continue;
    const rid = pool.pop();
    if (!rid) break;
    next[p.id] = rid;
  }
  return next;
}

export function newRoleId() {
  return uid("role");
}
