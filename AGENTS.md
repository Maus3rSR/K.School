# K.School — Agent Rules

## Vocabulaire : séance ≠ semestre

- **S1, S2…** désignent toujours les **séances** d'un cours (decks, `seance-XX`, tags `sXX-chY-slug`).
- Les **semestres** s'écrivent **Sem1 … Sem6** (ex. « JavaScript en Sem5 », « Docker en Sem6 ») — jamais « S5 » / « S6 », réservés aux séances.

## Fin de tâche sur un cours — audit de séquencement

Toute création ou modification sous `courses/`, `exercices/` ou `scenarios/` se termine par le skill `sequencing-audit` sur les séances touchées (pas sur tout le dépôt), et son rapport figure dans la réponse finale. Un cours sans « Profil pédagogique » dans son `programme.md` n'est audité qu'au niveau 1 (universel).

## Environnement local

- **Node** : le `node` du PATH (`~/.vite-plus/bin/node`, runtime 26.x) plante avec `libatomic.so.1: cannot open shared object file`. Utiliser le runtime **Node 24** de vite-plus en préfixant le PATH dans les commandes :
  ```bash
  export PATH="$HOME/.vite-plus/js_runtime/node/24.22.1/bin:$PATH"
  ```
  Repli possible : `~/.volta/tools/image/node/22.18.0/bin` (Node ≥ 20.19 requis : les paquets Nest 12 sont ESM-only et chargés en CJS via `require(esm)`).
- **Docker** : absent de la distro WSL. Docker Desktop est installé côté Windows (client `/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe`, v29.9.2) mais le daemon ne répond pas (`dockerDesktopLinuxEngine` injoignable — Docker Desktop probablement arrêté ou intégration WSL désactivée). Ne pas compter sur Docker en local ; pour un PostgreSQL de test sans Docker, le paquet npm `embedded-postgres` fonctionne (télécharge des binaires, aucune racine requise).
- **Workspaces npm vs pnpm** : `pnpm-workspace.yaml` capte `courses/*`, `exercices/*`, `scenarios/*`, `packages/*` (un niveau). Une appli autonome plus profonde (ex. `scenarios/ExcusesAsAService/automation/base/`) n'est pas membre du workspace : y utiliser `npm` et commiter son `package-lock.json`.

## RTK (Rust Token Killer) — Toujours utiliser

<!-- rtk-instructions v2 -->

**Toujours préfixer les commandes avec `rtk`**. Si RTK a un filtre dédié, il l'utilise. Sinon, la commande passe telle quelle. RTK est toujours sûr à utiliser.

**Important** : Même dans les chaînes avec `&&`, utiliser `rtk` :
```bash
# ❌ Wrong
git add . && git commit -m "msg" && git push

# ✅ Correct
rtk git add . && rtk git commit -m "msg" && rtk git push
```

### Commandes RTK par workflow

**Build & Compile** (80-90% savings)
```bash
rtk tsc        # TypeScript errors groupés par fichier (83%)
rtk lint       # ESLint/Biome violations groupées (84%)
rtk next build # Next.js build avec route metrics (87%)
```

**Test** (60-99% savings)
```bash
rtk vitest              # Vitest failures only (99.5%)
rtk playwright test     # Playwright failures only (94%)
rtk jest                # Jest failures only (99.5%)
```

**Git** (59-80% savings)
```bash
rtk git status   # Compact status
rtk git log      # Compact log (fonctionne avec tous les flags git)
rtk git diff     # Compact diff (80%)
rtk git add      # Confirmations ultra-compactes (59%)
rtk git commit   # Confirmations ultra-compactes (59%)
rtk git push     # Confirmations ultra-compactes
```

**JavaScript/TypeScript** (70-90% savings)
```bash
rtk pnpm install    # Compact install output (90%)
rtk pnpm list       # Compact dependency tree (70%)
rtk pnpm outdated   # Compact outdated packages (80%)
```

**Files & Search** (60-75% savings)
```bash
rtk ls <path>        # Tree format, compact (65%)
rtk grep <pattern>   # Search groupé par fichier (75%)
rtk find <pattern>   # Find groupé par répertoire (70%)
```

**Meta**
```bash
rtk gain            # Voir les statistiques de savings
rtk gain --history  # Historique des commandes avec savings
```

<!-- /rtk-instructions -->
