#!/usr/bin/env bash
# Exporta el Claude del Mac a este repo (PUBLICO) y lo sube a GitHub; la memoria va aparte, al VPS con login.
# Uso: bash ~/claude-cerebro/sincronizar.sh [--sin-push]
# Nunca copia la memoria, settings.json, ~/.claude.json, sesiones, historial ni MCP (datos privados y claves).
# Lo que no debe salir en publico se configura FUERA del repo, en ~/.config/claude-cerebro/:
#   excluir.txt   rutas relativas a ~/.claude que no se copian
#   redactar.tsv  lineas o parrafos que se borran de la copia
#   nombres.txt   nombres de clientes: si alguno aparece en la copia, no se sube nada
#   publicar.txt  skills nuevas aprobadas para publico; sin linea ahi, una skill nueva va solo a la capa privada
#   congelar.txt  rutas cuya copia en el repo se queda como esta: ni se actualiza, ni crece, ni se borra
set -euo pipefail

REPO="$(cd "$(dirname "$0")" && pwd)"
SRC="${CLAUDE_SRC:-$HOME/.claude}"
PRIV="${CLAUDE_CEREBRO_PRIV:-$HOME/.config/claude-cerebro}"
cd "$REPO"
[[ -f "$PRIV/excluir.txt" && -f "$PRIV/nombres.txt" ]] || { echo "Falta la config privada en $PRIV (excluir.txt y nombres.txt). No se exporta nada."; exit 1; }
[[ -d .git ]] || git init -b main -q

if git remote get-url origin >/dev/null 2>&1; then
  git pull --rebase --autostash -q || { echo "git pull fallo: resuelve el conflicto y vuelve a lanzar"; exit 1; }
fi

# Skills nuevas: por defecto NO salen en publico. Una carpeta de skills/ que aun no este en el repo, ni excluida,
# ni aprobada en publicar.txt, se apunta sola en excluir.txt (va solo a la capa privada del equipo) y se dice aqui.
# Asi una skill nueva con casos de clientes ni se publica ni deja sin subir todo lo demas.
ya="$(git ls-tree -d --name-only HEAD claude/skills/ 2>/dev/null | sed 's#^claude/skills/##' || true)"
if [[ -n "$ya" ]]; then
  nuevas=()
  for e in "$SRC/skills"/*/; do
    [[ -d "$e" ]] || continue
    n="$(basename "$e")"
    if grep -qxF "$n" <<<"$ya"; then continue; fi
    if grep -qxF "skills/$n/" "$PRIV/excluir.txt" || grep -qxF "skills/$n" "$PRIV/excluir.txt"; then continue; fi
    if [[ -f "$PRIV/publicar.txt" ]] && { grep -qxF "skills/$n/" "$PRIV/publicar.txt" || grep -qxF "skills/$n" "$PRIV/publicar.txt"; }; then continue; fi
    nuevas+=("$n")
  done
  if (( ${#nuevas[@]} > 25 )); then
    echo "Hay ${#nuevas[@]} skills que no estan en el repo: demasiadas de golpe para excluirlas solas. Revisa el repo antes de subir."; exit 1
  elif (( ${#nuevas[@]} > 0 )); then
    copia="$PRIV/excluir.txt.bak-auto-$(date +%Y%m%d)"
    if [[ ! -e "$copia" ]]; then cp -p "$PRIV/excluir.txt" "$copia"; fi
    { echo; echo "# $(date +%F) (automatico): skills nuevas, fuera del repo publico hasta aprobarlas en publicar.txt"
      for n in "${nuevas[@]}"; do echo "skills/$n/"; done; } >> "$PRIV/excluir.txt"
    echo "  skills nuevas que NO salen en publico (van solo al equipo): ${nuevas[*]}"
  fi
fi

# Rutas congeladas (congelar.txt): su copia en el repo se queda como ya esta publicada.
congeladas=()
if [[ -f "$PRIV/congelar.txt" ]]; then
  while IFS= read -r ruta; do
    ruta="${ruta%/}"
    if [[ -n "$ruta" && "$ruta" == */* && "$ruta" != *..* && "$ruta" != /* ]]; then congeladas+=("$ruta"); fi
  done < <(grep -vE '^\s*(#|$)' "$PRIV/congelar.txt" || true)
fi

EXCL=(--exclude .venv --exclude venv --exclude node_modules --exclude __pycache__ --exclude .git
      --exclude .DS_Store --exclude '*.pyc' --exclude '.env*' --exclude .claude-flow --exclude '*.log')

# excluir.txt usa rutas relativas a ~/.claude; rsync las quiere relativas a cada carpeta copiada.
excluir_de() {
  local carpeta="$1"
  grep -vE '^\s*(#|$)' "$PRIV/excluir.txt" | while IFS= read -r ruta; do
    [[ "$ruta" == "$carpeta/"* ]] && printf -- '--exclude=/%s\n' "${ruta#"$carpeta"/}"
  done
}

mkdir -p claude
rm -rf memoria

for f in CLAUDE.md voz-diego-marca.md anti-patrones-ia-redaccion.md; do
  if grep -qxF "$f" "$PRIV/excluir.txt"; then rm -f "claude/$f"; else cp "$SRC/$f" "claude/$f"; fi
done

# CLAUDE.md del proyecto (Ruflo) para ~/Claude del equipo
cp "$HOME/Claude/CLAUDE.md" claude/proyecto-CLAUDE.md

# -L resuelve los enlaces simbolicos (en Windows se romperian). --delete-excluded borra del repo lo que pase a estar excluido.
for d in skills agents commands kb-mercado hook-vault templates; do
  if grep -qxF "$d/" "$PRIV/excluir.txt"; then rm -rf "claude/$d"; continue; fi
  extra=()
  while IFS= read -r x; do extra+=("$x"); done < <(excluir_de "$d")
  for c in ${congeladas[@]+"${congeladas[@]}"}; do
    if [[ "$c" == "$d/"* ]]; then extra+=("--exclude=/${c#"$d"/}"); fi
  done
  # Enlaces a carpetas que macOS no deja leer de noche (p. ej. ~/Documents desde launchd):
  # se saltan y se conserva la copia que ya hay en el repo, en vez de abortar o borrarla.
  salvar=(); aparte="$(mktemp -d)"
  for e in "$SRC/$d"/*; do
    [[ -L "$e" ]] || continue
    if ! ls "$e/" >/dev/null 2>&1; then
      n="$(basename "$e")"; echo "  aviso: $d/$n no se puede leer ahora; se mantiene la copia anterior"
      extra+=("--exclude=/$n"); salvar+=("$n")
      [[ -e "claude/$d/$n" ]] && mv "claude/$d/$n" "$aparte/"
    fi
  done
  rsync -aL --delete --delete-excluded "${EXCL[@]}" ${extra[@]+"${extra[@]}"} "$SRC/$d/" "claude/$d/"
  for n in ${salvar[@]+"${salvar[@]}"}; do [[ -e "$aparte/$n" ]] && mv "$aparte/$n" "claude/$d/"; done
  rm -rf "$aparte"
done

# Lo congelado vuelve a quedar exactamente como esta en el repo (rsync lo ha quitado de la copia por estar excluido)
for c in ${congeladas[@]+"${congeladas[@]}"}; do
  rm -rf "claude/$c"
  if git cat-file -e "HEAD:claude/$c" 2>/dev/null; then git checkout -q HEAD -- "claude/$c"; fi
done

# Borrados de lineas/parrafos y comprobacion de nombres de clientes
if ! python3 "$REPO/aplicar-privado.py" "$PRIV" claude; then
  echo "Hay nombres privados en la copia: no se sube nada. Excluye el archivo o anade un borrado en $PRIV"; exit 1
fi

# Filtro de claves
if ! python3 "$REPO/revisar-secretos.py" claude; then
  echo "Revision de secretos con avisos: no se sube nada. Corrige o anade la excepcion en revisar-secretos.py"; exit 1
fi
rm -rf "$REPO/__pycache__"

# Capa privada del equipo (memoria + excluidos, claves tachadas) al VPS con login. El script vive fuera del repo.
if [[ "${1:-}" != "--sin-push" && -f "$PRIV/empaquetar-privado.py" ]]; then
  python3 "$PRIV/empaquetar-privado.py" --subir | tail -2 || { echo "Fallo la capa privada: el repo publico sigue adelante"; }
fi

git add -A
hecho=0
if git diff --cached --quiet; then echo "Sin cambios."; else git commit -q -m "Sincronizado $(date '+%F %H:%M')"; hecho=1; fi
# Sube lo de hoy y tambien lo que se quedo sin subir otra noche (un push que fallo): antes se quedaba en el Mac.
if [[ "${1:-}" != "--sin-push" ]]; then
  if (( hecho )) || [[ -n "$(git rev-list -1 '@{u}..HEAD' 2>/dev/null || true)" ]]; then
    git push -q || { echo "git push fallo: reintento en 20 s"; sleep 20; git push -q; }
  fi
fi
git log --oneline -1
