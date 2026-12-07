#!/usr/bin/env bash
# Comprueba qué devuelven las fuentes oficiales desde este servidor. Solo lee, no cambia nada.
cd "$(dirname "$0")/../.." || exit 1
mkdir -p logs/diagnostico
probar() {
  local nombre="$1" url="$2"
  local codigo tipo
  read -r codigo tipo < <(curl -s -o "logs/diagnostico/$nombre" -w "%{http_code} %{content_type}\n" -A "SinBando/1.0 (datos abiertos)" --max-time 60 "$url")
  echo "== $nombre: HTTP $codigo ($tipo), $(wc -c < "logs/diagnostico/$nombre") bytes"
  head -c 400 "logs/diagnostico/$nombre" | tr '\n' ' ' | cut -c1-400; echo; echo
}
probar senado-17.xml "https://www.senado.es/web/ficopendataservlet?tipoFich=10&legis=17"
probar senado-15.xml "https://www.senado.es/web/ficopendataservlet?tipoFich=10&legis=15"
probar concejales.html "https://concejales.redsara.es/consulta/"
grep -oiE 'href="[^"]*(xlsx|xls|csv|descarga|export)[^"]*"' logs/diagnostico/concejales.html | head -5
