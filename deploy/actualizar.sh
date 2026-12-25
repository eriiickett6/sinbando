#!/usr/bin/env bash
# Actualiza Sin Bando sin dejar la web caída. Uso: bash deploy/actualizar.sh
# Si algo falla al compilar, vuelve al código anterior y la web sigue como estaba.
set -euo pipefail
cd "$(dirname "$0")/.."
antes=$(git rev-parse HEAD)
puerto=$(cat .env.production .env.local .env 2>/dev/null | grep -m1 -E "^PORT=" | cut -d= -f2 || true)
puerto=${puerto:-3010}
volver() {
  echo "Ha fallado. Vuelvo a la versión anterior (${antes:0:7}); la web no se ha reiniciado." >&2
  git reset --hard -q "$antes"
  rm -rf .next && [ -d .next.anterior ] && mv .next.anterior .next
  npm ci --silent || true
}
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  echo "Hay cambios sin guardar en el servidor. Míralos con: git status" >&2
  exit 1
fi
git pull --ff-only
rm -rf .next.anterior
[ -d .next ] && cp -r .next .next.anterior
trap volver ERR
npm ci
npm run build
trap - ERR
pm2 restart sinbando --update-env
for i in 1 2 3 4 5 6 7 8 9 10; do
  if curl -fsS -o /dev/null "http://127.0.0.1:$puerto/"; then
    echo "Listo: $(git log -1 --format='%h %s')"
    rm -rf .next.anterior
    exit 0
  fi
  sleep 2
done
echo "La web no contesta en el puerto $puerto. Mira: pm2 logs sinbando --lines 40" >&2
exit 1
