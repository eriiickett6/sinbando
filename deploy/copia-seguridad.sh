#!/usr/bin/env bash
# Copia diaria de lo que no está en GitHub: datos/vivos y los .env. Guarda las 14 últimas en ~/copias-sinbando.
#   Activar:   bash deploy/copia-seguridad.sh activar     (cada día a las 5:20)
#   Restaurar: tar -xzf ~/copias-sinbando/sinbando-FECHA.tar.gz -C ~/sinbando && pm2 restart sinbando
set -euo pipefail
raiz="$(cd "$(dirname "$0")/.." && pwd)"
destino="$HOME/copias-sinbando"
if [ "${1:-}" = "activar" ]; then
  linea="20 5 * * * bash $raiz/deploy/copia-seguridad.sh >> $HOME/copias-sinbando.log 2>&1"
  { crontab -l 2>/dev/null | grep -v "copia-seguridad.sh" || true; echo "$linea"; } | crontab -
  echo "Activada: todos los días a las 5:20."
fi
umask 077
mkdir -p "$destino"
cosas=()
for c in .env .env.local .env.production datos/vivos; do [ -e "$raiz/$c" ] && cosas+=("$c"); done
[ ${#cosas[@]} -eq 0 ] && { echo "No hay nada que copiar"; exit 0; }
archivo="$destino/sinbando-$(date +%F).tar.gz"
tar -czf "$archivo.tmp" -C "$raiz" "${cosas[@]}"
mv "$archivo.tmp" "$archivo"
ls -1t "$destino"/sinbando-*.tar.gz | tail -n +15 | xargs -r rm --
echo "$(date '+%F %T') copia hecha: $(du -h "$archivo" | cut -f1)"
