#!/usr/bin/env bash
# Trae solo los cambios de GitHub al servidor, para no tener que escribir el comando cada vez.
# Uso: bash deploy/auto-actualizar.sh activar | desactivar | (sin nada: una pasada)
# - Si solo cambian datos (noticias), se ven al momento, sin compilar ni reiniciar.
# - Si cambia el código, usa actualizar.sh, que vuelve atrás si algo falla.
set -euo pipefail
cd "$(dirname "$0")/.."
DIR="$(pwd)"
MARCA="deploy/auto-actualizar.sh"
case "${1:-}" in
  activar)
    mkdir -p logs
    # cron no conoce la ruta de node y pm2: se guarda la de ahora
    LINEA="*/20 * * * * PATH=$(dirname "$(command -v node)"):$(dirname "$(command -v pm2)"):/usr/local/bin:/usr/bin:/bin bash $DIR/$MARCA >> $DIR/logs/actualizar.log 2>&1"
    ( crontab -l 2>/dev/null | grep -v "$MARCA" || true; echo "$LINEA" ) | crontab -
    echo "Activado: mira si hay cambios cada 20 minutos. Registro: logs/actualizar.log"
    exit 0 ;;
  desactivar)
    ( crontab -l 2>/dev/null | grep -v "$MARCA" || true ) | crontab -
    echo "Desactivado."
    exit 0 ;;
esac
mkdir -p logs
exec 9> logs/.actualizar.bloqueo
flock -n 9 || exit 0
git fetch -q origin main
[ "$(git rev-list --count HEAD..origin/main)" = 0 ] && exit 0
# Un commit que ya falló no se intenta otra vez: espera al siguiente
nuevo=$(git rev-parse origin/main)
[ "$(cat logs/.fallo 2>/dev/null || true)" = "$nuevo" ] && exit 0
echo "$(date '+%F %T') cambios nuevos: ${nuevo:0:7}"
if git diff --name-only HEAD origin/main | grep -qv '^datos/semilla/'; then
  if ! bash deploy/actualizar.sh; then echo "$nuevo" > logs/.fallo; exit 1; fi
else
  git merge --ff-only -q origin/main
  echo "Solo datos: publicados sin reiniciar."
fi
rm -f logs/.fallo
