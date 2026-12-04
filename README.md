# Loup-Garou · Application d'animation de partie

Application web (Next.js App Router, JavaScript, Tailwind CSS v4, composants shadcn/ui, Lucide) pour aider l'animateur d'une partie de Loup-Garou. Elle tourne entièrement dans le navigateur : pas de backend, tout est sauvegardé dans le LocalStorage.

## Lancer le projet

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000. Node.js 20 ou plus récent est requis.

Les polices (Inter, Cinzel) sont fournies par npm (`@fontsource`) : l'application fonctionne aussi hors ligne.

## Fonctionnalités

| Onglet | Rôle |
|---|---|
| **Joueurs & Rôles** | Ajouter, renommer et supprimer des joueurs (doublons refusés, sans tenir compte de la casse ni des accents). Les 15 rôles par défaut sont inclus ; on peut ajouter, modifier ou supprimer des rôles, régler le nombre d'exemplaires et l'instruction donnée à l'animateur. Un compteur cartes / joueurs s'affiche. |
| **Affectation** | Une ligne par joueur : un menu déroulant et un bouton de validation. Les exemplaires disponibles sont respectés et les rôles complets sont désactivés. Affiche la progression (x/y), les rôles déjà attribués et les joueurs sans rôle. Boutons *Aléatoire* (complète les joueurs restants) et *Vider*. Le bouton « Valider la distribution » lance la partie. |
| **Déroulement** | Écran de nuit immersif : numéro de la nuit, rôle appelé, joueurs concernés (avec un mode qui masque les noms), instruction, progression et boutons Précédent / Suivant (flèches du clavier sur ordinateur). Les rôles absents sont ignorés et les 4 loups sont regroupés en une seule étape. Fin de nuit, *Passer au jour*, nuit suivante, recommencer la nuit, historique. L'écran reste allumé (Wake Lock) quand le navigateur le permet. |
| **Chronomètre** | 60 s par défaut, avec des durées prédéfinies et des réglages de ±15 s. Cadran animé qui passe à l'orange puis au rouge quand le temps devient faible, signal sonore (Web Audio, aucun fichier) et message « Temps écoulé ! ». Le temps est calculé à partir d'un timestamp : il reste juste après une actualisation et continue en arrière-plan. Une pastille dans la barre du haut indique le temps restant sur les autres onglets. |

L'icône ⚙️ ouvre la réinitialisation : **Nouvelle partie** (garde les joueurs et les rôles) ou **Tout réinitialiser**. Les deux demandent une confirmation.

## Architecture

```
app/
  layout.js            Providers (Toast → Game) + AppShell
  page.js              Redirige vers /joueurs
  joueurs/ affectation/ deroulement/ chronometre/   Les 4 pages
components/
  ui/                  Composants style shadcn (button, card, input, badge, dialog, alert-dialog, progress…)
  layout/              App bar (haut sur ordinateur, onglets en bas sur mobile), menu de réinitialisation
  players/ roles/ assignment/ night/ timer/
context/
  game-context.jsx     État global (useReducer), chargement et sauvegarde automatiques, actions validées
  toast-context.jsx    Notifications
hooks/
  use-timer.js         Chronomètre basé sur des timestamps
  use-wake-lock.js
lib/
  storage.js           SEUL point d'accès au LocalStorage (gestion d'erreurs, quota, JSON corrompu)
  game-logic.js        Logique pure : état initial, validation des données, séquence de nuit, tirage aléatoire
  game-reducer.js      Toutes les transitions d'état
  defaults.js          Rôles par défaut, ordre de la nuit, instructions
  role-visuals.js      Icônes et couleurs des rôles
  sound.js             Alarme Web Audio
```

**Hydratation :** le serveur et le premier rendu client utilisent le même état par défaut. Le LocalStorage n'est lu que dans un `useEffect`, puis un écran de chargement s'affiche jusqu'à ce que les données soient prêtes. Il n'y a donc pas d'erreur d'hydratation.

**Ordre de la nuit :** chaque rôle par défaut possède une `key` stable (`salvateur`, `loup-noir`…). Un rôle renommé garde donc sa place dans la séquence (`NIGHT_ORDER` dans `lib/defaults.js`). Les rôles personnalisés et le Commissaire ne sont pas appelés la nuit.

Les instructions des rôles propres à votre variante (Alien, Sahara, Livreur…) sont génériques. Adaptez-les depuis le bouton ✏️ de chaque rôle.
