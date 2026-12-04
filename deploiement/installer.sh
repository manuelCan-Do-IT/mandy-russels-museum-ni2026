#!/usr/bin/env bash
# =============================================================================
# Installe le musée sur un serveur Debian 12 neuf : site + compteur de visites
# + espace statistiques du jury (API PHP de Blaise, adaptée).
#
# À lancer en root sur le serveur :
#   apt update && apt install -y git
#   git clone https://github.com/manuelCan-Do-IT/mandy-russels-museum-ni2026.git /var/www/musee
#   bash /var/www/musee/deploiement/installer.sh            (adresse IP détectée seule)
#   bash /var/www/musee/deploiement/installer.sh mon.domaine.fr   (si un nom de domaine existe)
#
# Mettre le site à jour ensuite :  cd /var/www/musee && git pull
# Aucun secret n'est écrit dans le dépôt : le mot de passe de la base est tiré au hasard,
# celui du jury est demandé à l'écran et seule son empreinte est gardée sur le serveur.
# =============================================================================
set -euo pipefail

[ "$(id -u)" = 0 ] || { echo "À lancer en root."; exit 1; }
SITE=/var/www/musee
API=/var/www/api-musee
[ -d "$SITE/.git" ] || { echo "Cloner d'abord le dépôt dans $SITE (voir en tête de ce fichier)."; exit 1; }

ADRESSE="${1:-$(hostname -I | awk '{print $1}')}"
echo "== Adresse du site : $ADRESSE"

echo "== 1/6 Installation d'Apache, PHP et MariaDB"
apt-get update -q
DEBIAN_FRONTEND=noninteractive apt-get install -y -q apache2 php libapache2-mod-php php-mysql mariadb-server openssl curl

echo "== 2/6 Base de données (compteur agrégé : page, jour, nombre)"
DB_MDP=$(openssl rand -hex 24)
mysql <<SQL
CREATE DATABASE IF NOT EXISTS museum_2046 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'musee'@'localhost' IDENTIFIED BY '$DB_MDP';
ALTER USER 'musee'@'localhost' IDENTIFIED BY '$DB_MDP';
GRANT SELECT, INSERT, UPDATE, DELETE ON museum_2046.* TO 'musee'@'localhost';
FLUSH PRIVILEGES;
USE museum_2046;
CREATE TABLE IF NOT EXISTS visits (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  page_path VARCHAR(64) NOT NULL,
  visit_date DATE NOT NULL,
  visit_count INT UNSIGNED NOT NULL DEFAULT 1,
  UNIQUE KEY page_jour (page_path, visit_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
SQL

echo "== 3/6 API (hors du dossier public du site)"
mkdir -p "$API/config"
rm -rf "$API/api"
cp -r "$SITE/deploiement/api-musee/api" "$API/api"
cat > "$API/config/database.php" <<PHP
<?php
\$pdo = new PDO('mysql:host=localhost;dbname=museum_2046;charset=utf8mb4', 'musee', '$DB_MDP', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
]);
PHP
cat > "$API/config/origines.php" <<PHP
<?php
return ['http://$ADRESSE', 'https://$ADRESSE'];
PHP

if [ ! -f "$API/config/jury.php" ]; then
  echo "== Mot de passe de l'espace statistiques (à donner au jury, jamais à écrire dans le dépôt)"
  read -r -s -p "Mot de passe du jury : " MDP_JURY; echo
  [ -n "$MDP_JURY" ] || { echo "Mot de passe vide : arrêt."; exit 1; }
  EMPREINTE=$(MDP_JURY="$MDP_JURY" php -r 'echo password_hash(getenv("MDP_JURY"), PASSWORD_DEFAULT);')
  unset MDP_JURY
  printf "<?php\nreturn ['password_hash' => '%s'];\n" "$EMPREINTE" > "$API/config/jury.php"
fi
chown -R root:www-data "$API"
chmod 750 "$API/config"
chmod 640 "$API/config/"*.php

echo "== 4/6 Apache"
cat > /etc/apache2/sites-available/musee.conf <<CONF
<VirtualHost *:80>
    ServerName $ADRESSE
    DocumentRoot $SITE
    <Directory $SITE>
        Options -Indexes
        AllowOverride None
        Require all granted
    </Directory>
    RedirectMatch 404 "/\.git"
    RedirectMatch 404 "^/deploiement/"
    Alias /api-musee $API/api
    <Directory $API/api>
        Options -Indexes
        AllowOverride None
        Require all granted
    </Directory>
    ErrorLog \${APACHE_LOG_DIR}/musee-erreurs.log
    CustomLog \${APACHE_LOG_DIR}/musee-acces.log combined
</VirtualHost>
CONF
a2dissite -q 000-default >/dev/null 2>&1 || true
a2ensite -q musee
systemctl restart apache2

echo "== 5/6 Suppression automatique des statistiques de plus de 25 mois"
cat > /etc/cron.daily/musee-purge-statistiques <<'CRON'
#!/bin/sh
mysql museum_2046 -e "DELETE FROM visits WHERE visit_date < CURDATE() - INTERVAL 25 MONTH;"
CRON
chmod 755 /etc/cron.daily/musee-purge-statistiques

echo "== 6/6 Test du compteur"
REPONSE=$(curl -s -X POST -H "Origin: http://$ADRESSE" -H 'Content-Type: application/json' -d '{"page":"/"}' http://localhost/api-musee/track-visit.php || true)
echo "Réponse du compteur : $REPONSE"
mysql museum_2046 -e "SELECT page_path, visit_date, visit_count FROM visits;"

echo
echo "Terminé."
echo "  Site            : http://$ADRESSE/"
echo "  Statistiques    : http://$ADRESSE/statistiques/"
echo "  Journaux Apache : gardés 14 jours par défaut (rotation Debian, /etc/logrotate.d/apache2)."
