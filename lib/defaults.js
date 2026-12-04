/**
 * Données de référence : rôles par défaut, ordre de la nuit, instructions.
 * Les rôles par défaut possèdent une `key` stable : elle sert à retrouver
 * leur place dans l'ordre de la nuit même s'ils sont renommés.
 */

export const DEFAULT_ROLES = [
  { key: "alien", name: "Alien", team: "special", instruction: "Alien, réveille-toi. Effectue ton action secrète, puis rendors-toi." },
  { key: "chasseur", name: "Chasseur", team: "village", instruction: "Chasseur, réveille-toi. Confirme ta présence d'un signe : s'il est éliminé, il emportera un joueur avec lui." },
  { key: "juge", name: "Juge", team: "village", instruction: "Juge, réveille-toi. Indique d'un signe si tu veux déclencher un second vote lors du prochain jour." },
  { key: "loup-noir", name: "Loup noir", team: "loup", instruction: "Loup noir : participe au choix de la victime avec la meute." },
  { key: "petite-fille", name: "Petite fille", team: "village", instruction: "Petite fille, réveille-toi. Effectue ton action, puis rendors-toi discrètement." },
  { key: "salvateur", name: "Salvateur", team: "village", instruction: "Salvateur, réveille-toi. Désigne le joueur que tu protèges cette nuit (pas le même que la nuit précédente)." },
  { key: "commissaire", name: "Commissaire", team: "village", instruction: "Le Commissaire n'est pas appelé la nuit." },
  { key: "chouafa", name: "Chouafa", team: "village", instruction: "Chouafa, réveille-toi. Désigne un joueur : montre-lui en silence la carte de ce joueur." },
  { key: "loup-bleu", name: "Loup bleu", team: "loup", instruction: "Loup bleu : participe au choix de la victime avec la meute." },
  { key: "ancien", name: "Ancien", team: "village", instruction: "Ancien, réveille-toi. Rappelle-lui en silence combien de vies il lui reste, puis rendors-le." },
  { key: "sahara", name: "Sahara", team: "special", instruction: "Sahara, réveille-toi. Effectue ton action, puis rendors-toi." },
  { key: "corbeau", name: "Corbeau", team: "village", instruction: "Corbeau, réveille-toi. Désigne un joueur qui aura deux voix contre lui au prochain vote." },
  { key: "loup-rouge", name: "Loup rouge", team: "loup", instruction: "Loup rouge : participe au choix de la victime avec la meute." },
  { key: "loup-simple", name: "Loup simple", team: "loup", instruction: "Loup simple : participe au choix de la victime avec la meute." },
  { key: "livreur", name: "Livreur", team: "village", instruction: "Livreur, réveille-toi. Désigne le joueur à qui tu livres ton colis cette nuit." },
];

export const WOLF_KEYS = ["loup-noir", "loup-bleu", "loup-rouge", "loup-simple"];

export const WOLF_GROUP = {
  key: "loups",
  name: "Loups-garous",
  instruction:
    "Loups-garous, réveillez-vous. Mettez-vous d'accord en silence sur la victime de cette nuit, puis rendormez-vous.",
};

/**
 * Ordre exact de la nuit. Une entrée = une étape d'appel.
 * Les loups sont regroupés dans une seule étape.
 */
export const NIGHT_ORDER = [
  ["salvateur"],
  ["chouafa"],
  WOLF_KEYS,
  ["alien"],
  ["chasseur"],
  ["corbeau"],
  ["juge"],
  ["sahara"],
  ["livreur"],
  ["ancien"],
  ["petite-fille"],
];

export const TIMER_PRESETS = [30, 60, 90, 120, 180, 300];
export const DEFAULT_TIMER_DURATION = 60;
