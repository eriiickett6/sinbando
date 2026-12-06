#!/usr/bin/env bash
# Programa la importación nocturna de datos oficiales (Congreso, Senado y ayuntamientos)
# y lanza la primera importación. Ejecutar una vez desde la carpeta del proyecto:
#   bash deploy/activar-datos.sh
set -euo pipefail
cd "$(dirname "$0")/.."
DIR="$(pwd)"
NODE="$(command -v node)"
mkdir -p logs datos/vivos

LINEA="37 4 * * * cd $DIR && $NODE scripts/importar/todo.mjs >> $DIR/logs/importar.log 2>&1"
# Quita una línea anterior de este proyecto y añade la nueva, sin tocar el resto del crontab.
( crontab -l 2>/dev/null | grep -v "scripts/importar/todo.mjs" ; echo "$LINEA" ) | crontab -
echo "Programado cada día a las 4:37:"
echo "  $LINEA"

echo "Primera importación (puede tardar 20-40 minutos la primera vez)..."
nohup "$NODE" scripts/importar/todo.mjs >> logs/importar.log 2>&1 &
echo "En marcha. Para ver cómo va:  tail -f $DIR/logs/importar.log"
