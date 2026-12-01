#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BASE_DIR="$SCRIPT_DIR/base"
SABOTAGE_DIR="$SCRIPT_DIR/sabotage"
DEFAULT_REMOTE="git@github.com:IUT-Metz-Kevin/Excuses-as-a-Service.git"
REMOTE="${REMOTE:-$DEFAULT_REMOTE}"
DRY_RUN=0
COMMAND=""
REPO_DIR=""
WORK_DIR=""

info() { printf '==> %s\n' "$*"; }
die() { printf 'Erreur : %s\n' "$*" >&2; exit 1; }

usage() {
  cat <<'EOF'
Usage : publish.sh [--dry-run] <main|reference|sabotage>

  main        publie base/ sur la branche main (commit « point de départ »)
  reference   publie la branche reference : main + chaque
              seance-0X/solution/chY-slug/ dans l'ordre, un commit et un tag
              annoté sX-chY-slug par chapitre
  sabotage    publie la branche orpheline sabotage : les *.patch et le README
              de sabotage/, après git apply --check sur les tags de référence

Options :
  --dry-run   construit tout dans un clone temporaire sans pousser vers GitHub
              (un REMOTE local, ex. un dépôt bare, reçoit quand même le push
              pour permettre le test) et affiche git log --oneline --decorate.

Variables :
  MAX_SEANCE  dernière séance publiée dans reference (défaut : toutes)
  REMOTE      dépôt cible (défaut : git@github.com:IUT-Metz-Kevin/Excuses-as-a-Service.git)
EOF
}

is_url_remote() {
  case "$REMOTE" in
    git@*|http://*|https://*|ssh://*|git://*) return 0 ;;
    *) return 1 ;;
  esac
}

pushes_enabled() {
  # En dry-run on ne pousse jamais vers une URL distante ; un REMOTE local
  # (chemin ou file://) reçoit le push même en dry-run pour les tests.
  [ "$DRY_RUN" -eq 0 ] || ! is_url_remote
}

confirm_publish() {
  printf 'Publication réelle vers %s.\n' "$REMOTE" >&2
  local reply=""
  read -r -p 'Tapez « oui » pour confirmer : ' reply || true
  [ "$reply" = "oui" ] || die "publication abandonnée"
}

setup_clone() {
  WORK_DIR="$(mktemp -d /tmp/excuses-publish.XXXXXX)"
  REPO_DIR="$WORK_DIR/repo"
  git clone --quiet "$REMOTE" "$REPO_DIR" || die "impossible de cloner $REMOTE"
  git -C "$REPO_DIR" config user.email >/dev/null 2>&1 || {
    git -C "$REPO_DIR" config user.name "Excuses-as-a-Service Publisher"
    git -C "$REPO_DIR" config user.email "publisher@localhost"
  }
  cd "$REPO_DIR"
}

repo_is_empty() {
  ! git rev-parse --verify HEAD >/dev/null 2>&1
}

mirror_base() {
  find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
  tar -C "$BASE_DIR" \
    --exclude='./node_modules' \
    --exclude='./dist' \
    --exclude='./coverage' \
    --exclude='./.env' \
    --exclude='./.env.*' \
    --exclude='*.tsbuildinfo' \
    -cf - . | tar -xf -
}

commit_if_changed() {
  git add -A
  if git diff --cached --quiet; then
    return 1
  fi
  git commit --quiet -m "$1"
}

solution_dirs() {
  find "$SCRIPT_DIR" -mindepth 3 -maxdepth 3 -type d \
    -path '*/seance-*/solution/ch[0-9]*' | sort | while IFS= read -r d; do
      n="${d#"$SCRIPT_DIR"/seance-}"; n=$((10#${n%%/*}))
      [ "$n" -le "${MAX_SEANCE:-99}" ] && printf '%s\n' "$d"
    done
}

tag_for_solution() {
  local rel="$1" seance_part ch_part seance_num
  seance_part="${rel%%/*}"
  ch_part="${rel##*/}"
  seance_num="${seance_part#seance-}"
  seance_num=$((10#$seance_num))
  printf 's%s-%s' "$seance_num" "$ch_part"
}

show_log() {
  info "git log --oneline --decorate $1"
  git log --oneline --decorate "$1" | head -50
}

cmd_main() {
  setup_clone

  if git rev-parse --verify origin/main >/dev/null 2>&1; then
    git checkout -B main origin/main
  elif repo_is_empty; then
    git checkout -B main
  else
    git checkout --orphan main
    git rm -rfq . 2>/dev/null || true
  fi

  mirror_base
  if commit_if_changed "Excuses-as-a-Service — point de départ"; then
    info "commit « point de départ » créé"
  else
    info "rien à committer : main est déjà à jour"
  fi

  if pushes_enabled; then
    if [ "$DRY_RUN" -eq 0 ]; then confirm_publish; fi
    git push origin main
  else
    info "[dry-run] push de main ignoré"
  fi
  show_log main
}

cmd_reference() {
  setup_clone

  git rev-parse --verify origin/main >/dev/null 2>&1 \
    || die "origin/main introuvable — publiez d'abord la branche main"
  git checkout -B reference origin/main

  local tags=()
  local sol rel tag
  while IFS= read -r sol; do
    rel="${sol#"$SCRIPT_DIR"/}"
    tag="$(tag_for_solution "$rel")"
    tags+=("$tag")
    info "chapitre $tag ← $rel"
    cp -a "$sol"/. .
    if commit_if_changed "$tag"; then
      :
    else
      info "  (aucun changement pour $tag)"
    fi
    git tag -a -f "$tag" -m "$tag"
  done < <(solution_dirs)

  if [ "${#tags[@]}" -eq 0 ]; then
    info "aucun dossier seance-*/solution/ch*/ trouvé — reference = main"
  fi

  if pushes_enabled; then
    if [ "$DRY_RUN" -eq 0 ]; then confirm_publish; fi
    git push --force origin reference
    local t
    for t in "${tags[@]}"; do
      git push --force origin "refs/tags/$t"
    done
  else
    info "[dry-run] push de reference et des tags ignoré"
  fi
  show_log reference
}

cmd_sabotage() {
  setup_clone

  [ -d "$SABOTAGE_DIR" ] || die "$SABOTAGE_DIR introuvable"
  shopt -s nullglob
  local patches=("$SABOTAGE_DIR"/*.patch)
  shopt -u nullglob
  [ -f "$SABOTAGE_DIR/README.md" ] || die "sabotage/README.md manquant"
  [ "${#patches[@]}" -gt 0 ] || die "aucun patch *.patch dans $SABOTAGE_DIR"

  local check_tags=() t
  for t in s2-ch5-discord s3-ch1-security; do
    if git rev-parse --verify "refs/tags/$t" >/dev/null 2>&1; then
      check_tags+=("$t")
    else
      info "[sabotage] tag $t absent — vérification partielle"
    fi
  done

  local p
  for t in "${check_tags[@]}"; do
    info "[sabotage] git apply --check des patches sur $t"
    git checkout -q "$t"
    for p in "${patches[@]}"; do
      git apply --check "$p" \
        || die "le patch $(basename "$p") ne s'applique pas proprement sur $t"
    done
  done

  git checkout --orphan sabotage
  git rm -rfq . 2>/dev/null || true
  for p in "${patches[@]}"; do
    cp "$p" .
  done
  cp "$SABOTAGE_DIR/README.md" ./README.md
  commit_if_changed "Sabotage — les correctifs du stagiaire du vendredi" \
    || die "rien à committer pour sabotage"

  if pushes_enabled; then
    if [ "$DRY_RUN" -eq 0 ]; then confirm_publish; fi
    git push --force origin sabotage
  else
    info "[dry-run] push de sabotage ignoré"
  fi
  show_log sabotage
}

for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=1 ;;
    main|reference|sabotage)
      [ -z "$COMMAND" ] || die "une seule sous-commande à la fois"
      COMMAND="$arg"
      ;;
    -h|--help) usage; exit 0 ;;
    *) die "argument inconnu : $arg" ;;
  esac
done

[ -n "$COMMAND" ] || { usage >&2; exit 1; }
[ -d "$BASE_DIR" ] || die "$BASE_DIR introuvable"

info "cible : $REMOTE"
[ "$DRY_RUN" -eq 1 ] && info "mode dry-run (pas de push vers une URL distante)"

trap 'rm -rf "$WORK_DIR"' EXIT

case "$COMMAND" in
  main) cmd_main ;;
  reference) cmd_reference ;;
  sabotage) cmd_sabotage ;;
esac
