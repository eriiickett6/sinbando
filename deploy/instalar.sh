#!/usr/bin/env bash
# Instala Sin Bando en un VPS Ubuntu que ya tiene otras webs.
# Uso (desde la carpeta del proyecto):  bash deploy/instalar.sh
# - No cambia tu versión de Node, ni el cortafuegos, ni las otras webs de nginx.
# - Busca un puerto libre a partir del 3010 para no chocar con lo que ya tienes.

set -euo pipefail

ok()    { printf '\n\033[1;32m%s\033[0m\n' "$1"; }
aviso() { printf '\n\033[1;33m%s\033[0m\n' "$1"; }
error() { printf '\n\033[1;31m%s\033[0m\n' "$1"; exit 1; }

DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$DIR"
[ -f package.json ] || error "Ejecuta el script desde la carpeta sinbando."

# 1. Node
command -v node >/dev/null || error "Node no está instalado. Instala Node 20 o superior y vuelve a ejecutar."
NODE_MAYOR="$(node -p 'process.versions.node.split(".")[0]')"
[ "$NODE_MAYOR" -ge 20 ] || error "Tienes Node $(node -v). Hace falta la 20 o superior. No lo cambio para no romper tus otras webs."
ok "Node $(node -v) correcto."

# 2. Datos
read -rp "Dominio de la web (por ejemplo sinbando.es): " DOMINIO
DOMINIO="${DOMINIO,,}"
[[ "$DOMINIO" =~ ^[a-z0-9.-]+\.[a-z]{2,}$ ]] || error "Ese dominio no es válido."

IP_VPS="$(curl -fsS4 https://ifconfig.me 2>/dev/null || hostname -I | awk '{print $1}')"
IP_DNS="$(getent ahostsv4 "$DOMINIO" | awk 'NR==1{print $1}' || true)"
if [ "$IP_DNS" != "$IP_VPS" ]; then
  aviso "El dominio $DOMINIO apunta a '${IP_DNS:-nada}' y tu VPS es $IP_VPS."
  aviso "Crea un registro A en tu proveedor de dominio con la IP $IP_VPS. Sin eso no habrá HTTPS."
  read -rp "¿Seguir igualmente? (s/n): " SEGUIR
  [ "$SEGUIR" = "s" ] || exit 0
fi

read -rp "¿Proteger la web con usuario y contraseña hasta que la revise el abogado? (s/n): " PRIVADA

# 3. Puerto libre (primero paro la versión anterior de Sin Bando, si la hay)
command -v pm2 >/dev/null && pm2 delete sinbando >/dev/null 2>&1 || true
PUERTO=3010
while ss -ltn "( sport = :$PUERTO )" | grep -q ":$PUERTO"; do PUERTO=$((PUERTO + 1)); done
ok "Usaré el puerto interno $PUERTO."

# 4. Variables de entorno
if [ ! -f .env.production ]; then
  cat > .env.production <<EOF
NEXT_PUBLIC_SITE_URL=https://$DOMINIO
SUPABASE_URL=
SUPABASE_ANON_KEY=
IP_HASH_SALT=$(openssl rand -hex 32)
PORT=$PUERTO
EOF
  chmod 600 .env.production
  ok "Creado .env.production (sin Supabase de momento)."
else
  sed -i "s|^NEXT_PUBLIC_SITE_URL=.*|NEXT_PUBLIC_SITE_URL=https://$DOMINIO|; s|^PORT=.*|PORT=$PUERTO|" .env.production
  ok "Actualizado .env.production con el dominio y el puerto."
fi

# 5. Instalar y compilar
ok "Instalando dependencias y compilando. Tarda un par de minutos..."
npm ci --no-audit --no-fund
npm run build

# 6. PM2
if ! command -v pm2 >/dev/null; then
  ok "Instalando PM2..."
  sudo npm install -g pm2
fi
pm2 delete sinbando >/dev/null 2>&1 || true
# Solo escucha en 127.0.0.1: desde fuera únicamente se entra por nginx
PORT=$PUERTO pm2 start npm --name sinbando --cwd "$DIR" -- start -- -p "$PUERTO" -H 127.0.0.1
pm2 save
ok "La web está arrancada en el puerto $PUERTO."

# 7. nginx (solo añade un sitio nuevo)
command -v nginx >/dev/null || { sudo apt-get update && sudo apt-get install -y nginx; }
command -v certbot >/dev/null || sudo apt-get install -y certbot python3-certbot-nginx

AUTH=""
if [ "$PRIVADA" = "s" ]; then
  read -rp "Usuario para entrar: " USU
  read -rsp "Contraseña para entrar: " PASS; echo
  printf '%s:%s\n' "$USU" "$(openssl passwd -apr1 "$PASS")" | sudo tee /etc/nginx/.sinbando_htpasswd >/dev/null
  sudo chmod 640 /etc/nginx/.sinbando_htpasswd
  sudo chown root:www-data /etc/nginx/.sinbando_htpasswd
  AUTH='        auth_basic "Sin Bando (en pruebas)";
        auth_basic_user_file /etc/nginx/.sinbando_htpasswd;'
fi

sudo tee /etc/nginx/sites-available/sinbando >/dev/null <<EOF
limit_req_zone \$binary_remote_addr zone=sinbando:10m rate=20r/s;

server {
    listen 80;
    listen [::]:80;
    server_name $DOMINIO www.$DOMINIO;

    server_tokens off;
    client_max_body_size 100k;

    # Una sola dirección para Google: www lleva al dominio sin www
    if (\$host = www.$DOMINIO) { return 301 \$scheme://$DOMINIO\$request_uri; }

    location / {
$AUTH
        limit_req zone=sinbando burst=40 nodelay;
        proxy_pass http://127.0.0.1:$PUERTO;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$remote_addr;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF
sudo ln -sf /etc/nginx/sites-available/sinbando /etc/nginx/sites-enabled/sinbando
if ! sudo nginx -t; then
  sudo rm -f /etc/nginx/sites-enabled/sinbando
  error "La configuración de nginx tiene un error. La he quitado y no he recargado nada: tus otras webs siguen igual."
fi
sudo systemctl reload nginx
ok "nginx configurado."

# 8. HTTPS
DOMINIOS=(-d "$DOMINIO")
IP_WWW="$(getent ahostsv4 "www.$DOMINIO" | awk 'NR==1{print $1}' || true)"
[ "$IP_WWW" = "$IP_VPS" ] && DOMINIOS+=(-d "www.$DOMINIO")
if [ "$IP_DNS" = "$IP_VPS" ]; then
  sudo certbot --nginx "${DOMINIOS[@]}" --redirect --agree-tos --register-unsafely-without-email --non-interactive \
    || aviso "No se pudo sacar el certificado. Revisa el DNS y ejecuta: sudo certbot --nginx -d $DOMINIO --redirect"
else
  aviso "HTTPS pendiente: cuando el dominio apunte al VPS, ejecuta: sudo certbot --nginx -d $DOMINIO -d www.$DOMINIO --redirect"
fi

# 9. Que PM2 arranque solo tras un reinicio
sudo env PATH="$PATH:$(dirname "$(command -v node)")" "$(command -v pm2)" startup systemd -u "$USER" --hp "$HOME" >/dev/null
pm2 save

ok "LISTO. Abre https://$DOMINIO"
echo "Ver estado:      pm2 status"
echo "Ver errores:     pm2 logs sinbando"
echo "Actualizar web:  git pull o sube los archivos nuevos, y luego: npm ci && npm run build && pm2 restart sinbando"
