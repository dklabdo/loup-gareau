import { createInitialState, createInitialNight, createInitialTimer, createDefaultRoles, sanitizeState } from "./game-logic";

/**
 * Reducer central de la partie. Toute modification de l'état passe par ici,
 * ce qui permet une sauvegarde automatique unique dans le provider.
 */
export function gameReducer(state, action) {
  switch (action.type) {
    case "HYDRATE":
      return sanitizeState(action.payload);

    /* ----- Joueurs ----- */
    case "ADD_PLAYER":
      return { ...state, players: [...state.players, action.player] };

    case "RENAME_PLAYER":
      return {
        ...state,
        players: state.players.map((p) => (p.id === action.id ? { ...p, name: action.name } : p)),
      };

    case "TOGGLE_ELIMINATED":
      return {
        ...state,
        players: state.players.map((p) => (p.id === action.id ? { ...p, eliminated: !p.eliminated } : p)),
      };

    case "REMOVE_PLAYER": {
      const { [action.id]: removed, ...assignments } = state.assignments;
      return {
        ...state,
        players: state.players.filter((p) => p.id !== action.id),
        assignments,
        distributionValidated: false,
      };
    }

    /* ----- Rôles ----- */
    case "ADD_ROLE":
      return { ...state, roles: [...state.roles, action.role] };

    case "UPDATE_ROLE":
      return {
        ...state,
        roles: state.roles.map((r) => (r.id === action.id ? { ...r, ...action.patch } : r)),
      };

    case "REMOVE_ROLE": {
      const assignments = {};
      let touched = false;
      for (const [pid, rid] of Object.entries(state.assignments)) {
        if (rid === action.id) touched = true;
        else assignments[pid] = rid;
      }
      return {
        ...state,
        roles: state.roles.filter((r) => r.id !== action.id),
        assignments,
        distributionValidated: touched ? false : state.distributionValidated,
      };
    }

    case "RESTORE_DEFAULT_ROLES": {
      const existingKeys = new Set(state.roles.map((r) => r.key).filter(Boolean));
      const missing = createDefaultRoles().filter((r) => !existingKeys.has(r.key));
      return { ...state, roles: [...state.roles, ...missing] };
    }

    /* ----- Affectation ----- */
    case "ASSIGN": {
      const assignments = { ...state.assignments };
      if (action.roleId) assignments[action.playerId] = action.roleId;
      else delete assignments[action.playerId];
      return { ...state, assignments, distributionValidated: false };
    }

    case "SET_ASSIGNMENTS":
      return { ...state, assignments: action.assignments, distributionValidated: false };

    case "VALIDATE_DISTRIBUTION":
      return { ...state, distributionValidated: true, night: createInitialNight(), history: [], notes: {} };

    /* ----- Nuit ----- */
    case "NIGHT_GOTO":
      return { ...state, night: { ...state.night, stepIndex: Math.max(0, action.stepIndex) } };

    case "SET_NOTE": {
      const key = String(action.night);
      return {
        ...state,
        notes: { ...state.notes, [key]: { ...(state.notes[key] || {}), [action.stepKey]: action.text } },
      };
    }

    case "NIGHT_RESTART":
      return { ...state, night: { ...state.night, stepIndex: 0, phase: "night" } };

    case "NIGHT_TO_DAY":
      return {
        ...state,
        night: { ...state.night, phase: "day" },
        history: [...state.history.filter((h) => h.night !== action.record.night), action.record],
      };

    case "NIGHT_START_NEXT":
      return { ...state, night: { number: state.night.number + 1, stepIndex: 0, phase: "night" } };

    case "NIGHT_BACK_TO_NIGHT":
      return { ...state, night: { ...state.night, phase: "night" } };

    /* ----- Chronomètre ----- */
    case "TIMER_SET":
      return { ...state, timer: { ...state.timer, ...action.patch } };

    /* ----- Réinitialisation ----- */
    case "NEW_GAME":
      return {
        ...state,
        players: state.players.map((p) => ({ ...p, eliminated: false })),
        assignments: {},
        distributionValidated: false,
        night: createInitialNight(),
        history: [],
        notes: {},
        timer: { ...createInitialTimer(), duration: state.timer.duration, remainingMs: state.timer.duration * 1000 },
      };

    case "RESET_ALL":
      return createInitialState();

    default:
      return state;
  }
}
