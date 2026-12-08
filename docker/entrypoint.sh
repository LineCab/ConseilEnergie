#!/bin/sh
# Prépare les volumes persistants (droits pour Apache), puis lance le serveur.
set -eu

mkdir -p "$CE_DATA_DIR" "$CE_LOG_DIR"
touch "$CE_LOG_DIR/mail.log" "$CE_LOG_DIR/php-error.log"
chown -R www-data:www-data "$CE_DATA_DIR" "$CE_LOG_DIR"

if [ -n "${SMTP_HOST:-}" ]; then
  echo "[conseilenergie] E-mails du formulaire envoyés via ${SMTP_HOST} (${SMTP_SECURITY:-starttls})"
else
  echo "[conseilenergie] ATTENTION : SMTP_HOST n'est pas défini, le formulaire de contact ne pourra pas envoyer d'e-mails." >&2
fi

exec "$@"
