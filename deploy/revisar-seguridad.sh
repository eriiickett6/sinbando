#!/usr/bin/env bash
# Revisión de seguridad del servidor. SOLO MIRA: no cambia nada. Uso: bash deploy/revisar-seguridad.sh
# No enseña claves ni contraseñas, así que el resultado se puede compartir.
cd "$(dirname "$0")/.." || exit 1
bien() { printf '  BIEN   %s\n' "$1"; }
ojo() { printf '  OJO    %s\n' "$1"; }
echo "== Archivos"
envs=(); for f in .env .env.local .env.production; do [ -f "$f" ] && envs+=("$f"); done
if [ ${#envs[@]} -gt 0 ]; then
  for f in "${envs[@]}"; do p=$(stat -c %a "$f"); [ "$p" = "600" ] && bien "$f solo lo lees tú" || ojo "$f tiene permisos $p. Arréglalo con: chmod 600 $f"; done
  for v in NEXT_PUBLIC_SITE_URL SUPABASE_URL SUPABASE_ANON_KEY SUPABASE_SERVICE_ROLE_KEY ADMIN_CLAVE IP_HASH_SALT ANTHROPIC_API_KEY; do
    grep -hqE "^$v=.+" "${envs[@]}" && bien "$v está puesta" || ojo "$v está vacía"
  done
else ojo "no hay archivo .env"; envs=(/dev/null); fi
[ -n "$(git ls-files .env .env.local .env.production)" ] && ojo "hay un .env dentro de git" || bien "los .env no están en git"
clave=$(grep -hE '^SUPABASE_SERVICE_ROLE_KEY=' "${envs[@]}" | cut -d= -f2- | tr -d "\"' ")
if [ -n "$clave" ] && [ -d .next/static ]; then grep -rqF -- "$clave" .next/static && ojo "la clave de servicio está en el código público: cámbiala ya en Supabase" || bien "la clave de servicio no sale al navegador"; fi
echo "== Dependencias"
npm audit --omit=dev >/dev/null 2>&1 && bien "sin fallos conocidos" || ojo "hay fallos conocidos: npm audit --omit=dev"
echo "== Puertos abiertos a internet"
ss -tlnH 2>/dev/null | awk '{print $4}' | grep -vE '^(127\.|\[::1\])' | sed 's/.*://' | sort -un | while read -r n; do
  case "$n" in 80|443|2626) bien "$n" ;; *) ojo "$n escucha hacia fuera. Si es una app, debería ir solo por nginx" ;; esac
done
echo "== Servidor"
command -v fail2ban-client >/dev/null && bien "fail2ban instalado" || ojo "falta fail2ban"
dpkg -l unattended-upgrades 2>/dev/null | grep -q '^ii' && bien "parches automáticos instalados" || ojo "faltan los parches automáticos (unattended-upgrades)"
[ -f /var/run/reboot-required ] && ojo "hay actualizaciones que piden reiniciar" || bien "no hace falta reiniciar"
s=$(cat /etc/ssh/sshd_config /etc/ssh/sshd_config.d/*.conf 2>/dev/null)
grep -qiE '^\s*PasswordAuthentication\s+no' <<<"$s" && bien "SSH sin contraseña" || ojo "SSH acepta contraseña. Antes de quitarla, comprueba que entras con clave"
grep -qiE '^\s*PermitRootLogin\s+no' <<<"$s" && bien "root no entra por SSH" || ojo "root puede entrar por SSH"
crontab -l 2>/dev/null | grep -q copia-seguridad.sh && bien "copia diaria activada" || ojo "sin copia diaria: bash deploy/copia-seguridad.sh activar"
echo "== Web"
u=$(grep -hE '^NEXT_PUBLIC_SITE_URL=' "${envs[@]}" | cut -d= -f2- | tr -d "\"' ")
case "$u" in https://*) bien "usa https" ;; "") ojo "falta NEXT_PUBLIC_SITE_URL: Google verá direcciones de localhost" ;; *) ojo "va sin https ($u). Con las cuentas activas es imprescindible" ;; esac
if [ "${u#https://}" != "$u" ]; then
  curl -fsS -m 10 "$u/" 2>/dev/null | grep -q "Sin Bando" && bien "$u enseña Sin Bando" || ojo "$u no enseña Sin Bando: falta su certificado o su sitio en nginx"
fi
