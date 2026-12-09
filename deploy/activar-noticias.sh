#!/usr/bin/env bash
# Programa la generación de noticias cada 2 horas (de 7:17 a 23:17) y lanza una primera pasada.
# Ejecutar una vez desde la carpeta del proyecto:  bash deploy/activar-noticias.sh
set -euo pipefail
cd "$(dirname "$0")/.."
DIR="$(pwd)"
NODE="$(command -v node)"
mkdir -p logs datos/vivos

ENV=""
for f in .env.production.local .env.local .env.production .env; do
  if [ -f "$f" ]; then ENV="$f"; break; fi
done
if [ -z "$ENV" ]; then echo "No encuentro el fichero .env del proyecto"; exit 1; fi
if ! grep -q '^ANTHROPIC_API_KEY=.\+' "$ENV"; then
  echo "Falta ANTHROPIC_API_KEY en $ENV. Añádela con: nano $ENV"
  exit 1
fi

LINEA="17 7-23/2 * * * cd $DIR && $NODE --env-file=$ENV scripts/noticias/generar.mjs >> $DIR/logs/noticias.log 2>&1"
( crontab -l 2>/dev/null | grep -v "scripts/noticias/generar.mjs" ; echo "$LINEA" ) | crontab -
echo "Programado cada 2 horas:"
echo "  $LINEA"
echo "Primera pasada..."
"$NODE" --env-file="$ENV" scripts/noticias/generar.mjs 2>&1 | tee -a logs/noticias.log
