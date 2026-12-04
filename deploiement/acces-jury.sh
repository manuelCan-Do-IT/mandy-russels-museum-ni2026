#!/usr/bin/env bash
# =============================================================================
# Change le code d'accès de l'espace statistiques (jury), sur le serveur.
#   bash /var/www/musee/deploiement/acces-jury.sh
# Vérifie d'abord le clavier (la console Proxmox est souvent en QWERTY),
# demande le code deux fois, ne garde que son empreinte.
# =============================================================================
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "À lancer en root."; exit 1; }
FICHIER=/var/www/api-musee/config/jury.php

echo "== Test du clavier : tapez exactement   azerty 123   puis Entrée (le texte s'affiche)."
read -r -p "> " TEST
if [ "$TEST" != "azerty 123" ]; then
  echo "Le clavier ne tape pas ce que vous voyez (reçu : « $TEST »)."
  echo "Corrigez la disposition du clavier, ou connectez-vous en SSH depuis votre PC, puis relancez."
  exit 1
fi
echo "Clavier correct."

read -r -s -p "Nouveau code du jury : " CODE1; echo
read -r -s -p "Encore une fois : " CODE2; echo
[ -n "$CODE1" ] || { echo "Code vide : rien n'est changé."; exit 1; }
[ "$CODE1" = "$CODE2" ] || { echo "Les deux saisies sont différentes : rien n'est changé."; exit 1; }

EMPREINTE=$(CODE="$CODE1" php -r 'echo password_hash(getenv("CODE"), PASSWORD_DEFAULT);')
TAILLE=${#CODE1}
unset CODE1 CODE2
printf "<?php\nreturn ['password_hash' => '%s'];\n" "$EMPREINTE" > "$FICHIER"
chown root:www-data "$FICHIER"
chmod 640 "$FICHIER"
echo "Code changé ($TAILLE caractères). Reconnectez-vous sur la page des statistiques."
