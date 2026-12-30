#!/usr/bin/env bash
# Guarda una clave en .env.production sin enseñarla en pantalla.
# Uso: bash deploy/poner-clave.sh ADMIN_CLAVE
set -euo pipefail
cd "$(dirname "$0")/.."
nombre="${1:-}"
case "$nombre" in
  ADMIN_CLAVE|SUPABASE_URL|SUPABASE_ANON_KEY|SUPABASE_SERVICE_ROLE_KEY|ANTHROPIC_API_KEY|TITULAR_NOMBRE|TITULAR_NIF|TITULAR_DOMICILIO) ;;
  *) echo "Uso: bash deploy/poner-clave.sh ADMIN_CLAVE (o SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY)" >&2; exit 1 ;;
esac
[ -f .env.production ] || { echo "No existe .env.production. Ejecuta antes: bash deploy/instalar.sh" >&2; exit 1; }
echo "Escribe o pega $nombre y pulsa Intro. No se verá nada en pantalla, es normal."
IFS= read -rs valor; echo
[ -n "$valor" ] || { echo "Está vacía. No he cambiado nada." >&2; exit 1; }
# Sin espacios ni signos que el archivo .env interpreta de otra forma
if [[ "$nombre" == TITULAR_* ]]; then
  if [[ "$valor" == *[\"\\\$\`\']* ]]; then echo "Quita comillas, barras invertidas y el signo del dólar. No he cambiado nada." >&2; exit 1; fi
  valor="\"$valor\""
elif ! [[ "$valor" =~ ^[A-Za-z0-9._:/@%+=,-]+$ ]]; then
  echo "Usa solo letras sin acento, números y estos signos: . _ : / @ % + = , -  No he cambiado nada." >&2; exit 1
fi
if [ "$nombre" = ADMIN_CLAVE ]; then
  [ "${#valor}" -ge 12 ] || { echo "Tiene que tener 12 caracteres o más. No he cambiado nada." >&2; exit 1; }
  echo "Repítela:"; IFS= read -rs otra; echo
  [ "$valor" = "$otra" ] || { echo "No coinciden. No he cambiado nada." >&2; exit 1; }
fi
umask 077
tmp=$(mktemp .env.production.XXXXXX); trap 'rm -f "$tmp"' EXIT
grep -v "^$nombre=" .env.production > "$tmp" || true
[ -z "$(tail -c1 "$tmp")" ] || echo >> "$tmp"
printf '%s=%s\n' "$nombre" "$valor" >> "$tmp"
chmod 600 "$tmp"; mv "$tmp" .env.production
echo "Guardada $nombre."
if [ -z "${SIN_REINICIO:-}" ]; then pm2 restart sinbando --update-env >/dev/null && echo "Web reiniciada."; fi
