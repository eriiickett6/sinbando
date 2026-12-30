#!/usr/bin/env bash
# Pone, enseña o quita los datos del titular que salen en el aviso legal.
# Uso: bash deploy/titular.sh        (los pregunta y enseña antes de guardar)
#      bash deploy/titular.sh quitar (los borra)
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f .env.production ] || { echo "No existe .env.production. Ejecuta antes: bash deploy/instalar.sh" >&2; exit 1; }
guardar() { # sin argumentos borra; con tres, los guarda
  umask 077
  local tmp; tmp=$(mktemp .env.production.XXXXXX)
  grep -vE '^TITULAR_(NOMBRE|NIF|DOMICILIO)=' .env.production > "$tmp" || true
  [ -z "$(tail -c1 "$tmp")" ] || echo >> "$tmp"
  if [ $# -eq 3 ]; then printf 'TITULAR_NOMBRE="%s"\nTITULAR_NIF="%s"\nTITULAR_DOMICILIO="%s"\n' "$1" "$2" "$3" >> "$tmp"; fi
  chmod 600 "$tmp"; mv "$tmp" .env.production
  if [ -z "${SIN_REINICIO:-}" ]; then pm2 restart sinbando --update-env >/dev/null; echo "Web reiniciada."; fi
}
if [ "${1:-}" = quitar ]; then guardar; echo "Quitados. El aviso legal ya no enseña ningún titular."; exit 0; fi
preguntar() {
  local v
  while true; do
    # Descarta lo que se haya pegado de más, para que no cuente como respuesta
    while read -r -t 0.3 _; do :; done
    read -rp "$1: " v
    if [ -z "$v" ]; then echo "  Está vacío. Escríbelo o pulsa Ctrl+C para salir." >&2
    elif [[ "$v" == *[\"\\\$\`\']* || "$v" == *deploy/* ]]; then echo "  Eso no parece válido. No uses comillas, barras invertidas ni el signo del dólar." >&2
    else REPLY=$v; return; fi
  done
}
echo "Estos datos los verá cualquiera en el aviso legal y en la página de privacidad."
echo "Para salir sin cambiar nada: Ctrl+C"
preguntar "Nombre y apellidos (o empresa)"; nombre=$REPLY
preguntar "NIF o CIF"; nif=${REPLY^^}
preguntar "Domicilio completo (calle, número, código postal y ciudad)"; dom=$REPLY
printf '\n  %s\n  %s\n  %s\n\n' "$nombre" "$nif" "$dom"
read -rp "¿Lo publico así? (s/n): " si
[ "$si" = s ] || { echo "No he cambiado nada."; exit 0; }
guardar "$nombre" "$nif" "$dom"
echo "Guardado. Míralo en la página /aviso-legal"
