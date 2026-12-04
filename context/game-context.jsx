"use client";

import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { gameReducer } from "@/lib/game-reducer";
import { createInitialState, canAssign, randomFill, newRoleId, countAssigned } from "@/lib/game-logic";
import { loadState, saveState, clearState } from "@/lib/storage";
import { cleanName, normalizeName, uid } from "@/lib/utils";
import { useToast } from "./toast-context";

const GameContext = createContext(null);

/**
 * Provider central :
 * 1. démarre avec un état par défaut identique serveur/client (pas d'erreur d'hydratation) ;
 * 2. charge le LocalStorage dans un useEffect (client uniquement) ;
 * 3. sauvegarde automatiquement après chaque modification, une fois chargé.
 */
export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);
  const [hydrated, setHydrated] = useState(false);
  const toast = useToast();
  const stateRef = useRef(state);
  stateRef.current = state;
  const lastErrorRef = useRef(null);

  // Chargement initial
  useEffect(() => {
    const result = loadState();
    if (result.data) dispatch({ type: "HYDRATE", payload: result.data });
    if (!result.ok && result.error) toast(result.error, "error");
    setHydrated(true);
  }, [toast]);

  // Sauvegarde automatique
  useEffect(() => {
    if (!hydrated) return;
    const res = saveState(state);
    if (!res.ok && res.error !== lastErrorRef.current) toast(res.error, "error");
    lastErrorRef.current = res.ok ? null : res.error;
  }, [state, hydrated, toast]);

  const actions = useMemo(() => {
    const get = () => stateRef.current;
    const fail = (error) => ({ ok: false, error });
    const OK = { ok: true };

    const isDuplicate = (list, name, exceptId) =>
      list.some((x) => x.id !== exceptId && normalizeName(x.name) === normalizeName(name));

    return {
      /* Joueurs */
      addPlayer(rawName) {
        const name = cleanName(rawName);
        if (!name) return fail("Le nom ne peut pas être vide.");
        if (name.length > 30) return fail("Nom trop long (30 caractères max).");
        if (isDuplicate(get().players, name)) return fail(`« ${name} » existe déjà.`);
        dispatch({ type: "ADD_PLAYER", player: { id: uid("player"), name } });
        return OK;
      },
      renamePlayer(id, rawName) {
        const name = cleanName(rawName);
        if (!name) return fail("Le nom ne peut pas être vide.");
        if (name.length > 30) return fail("Nom trop long (30 caractères max).");
        if (isDuplicate(get().players, name, id)) return fail(`« ${name} » existe déjà.`);
        dispatch({ type: "RENAME_PLAYER", id, name });
        return OK;
      },
      toggleEliminated(id) {
        dispatch({ type: "TOGGLE_ELIMINATED", id });
      },
      removePlayer(id) {
        dispatch({ type: "REMOVE_PLAYER", id });
        return OK;
      },

      /* Rôles */
      addRole({ name: rawName, count = 1, instruction = "", team = "village" }) {
        const name = cleanName(rawName);
        if (!name) return fail("Le nom du rôle est obligatoire.");
        if (isDuplicate(get().roles, name)) return fail(`Le rôle « ${name} » existe déjà.`);
        dispatch({
          type: "ADD_ROLE",
          role: { id: newRoleId(), key: null, name, team, instruction: instruction.trim(), count: clampCount(count), isDefault: false },
        });
        return OK;
      },
      updateRole(id, patch) {
        const s = get();
        const next = { ...patch };
        if ("name" in next) {
          next.name = cleanName(next.name);
          if (!next.name) return fail("Le nom du rôle est obligatoire.");
          if (isDuplicate(s.roles, next.name, id)) return fail(`Le rôle « ${next.name} » existe déjà.`);
        }
        if ("count" in next) {
          next.count = clampCount(next.count);
          const used = countAssigned(s.assignments)[id] || 0;
          if (next.count < used)
            return fail(`${used} joueur(s) ont déjà ce rôle : retirez d'abord des affectations.`);
        }
        if ("instruction" in next) next.instruction = String(next.instruction).trim();
        dispatch({ type: "UPDATE_ROLE", id, patch: next });
        return OK;
      },
      removeRole(id) {
        dispatch({ type: "REMOVE_ROLE", id });
        return OK;
      },
      restoreDefaultRoles() {
        dispatch({ type: "RESTORE_DEFAULT_ROLES" });
        return OK;
      },

      /* Affectation */
      assign(playerId, roleId) {
        const s = get();
        if (roleId && !canAssign(s, playerId, roleId)) return fail("Plus aucun exemplaire disponible pour ce rôle.");
        dispatch({ type: "ASSIGN", playerId, roleId: roleId || null });
        return OK;
      },
      randomAssign() {
        const s = get();
        dispatch({ type: "SET_ASSIGNMENTS", assignments: randomFill(s.players, s.roles, s.assignments) });
        return OK;
      },
      clearAssignments() {
        dispatch({ type: "SET_ASSIGNMENTS", assignments: {} });
        return OK;
      },
      validateDistribution() {
        const s = get();
        if (!s.players.length) return fail("Ajoutez des joueurs avant de valider.");
        const missing = s.players.filter((p) => !s.assignments[p.id]).length;
        if (missing) return fail(`${missing} joueur(s) n'ont pas encore de rôle.`);
        dispatch({ type: "VALIDATE_DISTRIBUTION" });
        return OK;
      },

      /* Nuit */
      goToStep(stepIndex) {
        dispatch({ type: "NIGHT_GOTO", stepIndex });
      },
      setNote(stepKey, text) {
        dispatch({ type: "SET_NOTE", night: get().night.number, stepKey, text });
      },
      restartNight() {
        dispatch({ type: "NIGHT_RESTART" });
      },
      endNight(steps) {
        const s = get();
        dispatch({
          type: "NIGHT_TO_DAY",
          record: {
            night: s.night.number,
            endedAt: Date.now(),
            steps: steps.map((st) => ({
              key: st.key,
              note: (s.notes[s.night.number] || {})[st.key] || "",
              name: st.name,
              players: st.groups.flatMap((g) => g.players.map((p) => p.name)),
            })),
          },
        });
      },
      startNextNight() {
        dispatch({ type: "NIGHT_START_NEXT" });
      },
      backToNight() {
        dispatch({ type: "NIGHT_BACK_TO_NIGHT" });
      },

      /* Chronomètre */
      setTimer(patch) {
        dispatch({ type: "TIMER_SET", patch });
      },

      /* Réinitialisation */
      newGame() {
        dispatch({ type: "NEW_GAME" });
      },
      resetAll() {
        clearState();
        dispatch({ type: "RESET_ALL" });
      },
    };
  }, []);

  const value = useMemo(() => ({ state, hydrated, actions }), [state, hydrated, actions]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

function clampCount(n) {
  const v = Math.floor(Number(n));
  if (!Number.isFinite(v)) return 1;
  return Math.max(0, Math.min(99, v));
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame doit être utilisé dans GameProvider");
  return ctx;
}
