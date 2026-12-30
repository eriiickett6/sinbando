#!/usr/bin/env bash
# Prepara este servidor para seguir actualizando la web con el repositorio de GitHub en PRIVADO.
# Crea una llave que solo sirve para LEER este repositorio. Se puede ejecutar las veces que haga falta.
set -euo pipefail
cd "$(dirname "$0")/.."
repo=eriiickett6/sinbando
llave="$HOME/.ssh/sinbando_github"
mkdir -p "$HOME/.ssh"; chmod 700 "$HOME/.ssh"
[ -f "$llave" ] || ssh-keygen -q -t ed25519 -N "" -C "vps-sinbando" -f "$llave"
echo "1. Abre https://github.com/$repo/settings/keys/new"
echo "2. Title: vps. Key: copia la línea de abajo. NO marques Allow write access. Pulsa Add key."
echo; cat "$llave.pub"; echo
read -rp "Cuando la hayas añadido, pulsa Intro: " _
orden="ssh -i $llave -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new"
if ! GIT_SSH_COMMAND="$orden" git ls-remote "git@github.com:$repo.git" HEAD >/dev/null; then
  echo "GitHub no acepta la llave todavía. No he cambiado nada: repasa los pasos y ejecuta esto otra vez." >&2; exit 1
fi
git config core.sshCommand "$orden"
git remote set-url origin "git@github.com:$repo.git"
git fetch -q origin
echo "Listo. Ya puedes poner el repositorio en privado:"
echo "https://github.com/$repo/settings > Danger Zone > Change visibility > Make private"
