# Conseil Énergie — image du site (pages statiques Astro + PHP pour le formulaire)

# 1. Construction du site
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# 2. Serveur web : Apache + PHP (contact.php envoie les e-mails en SMTP, variables SMTP_*)
FROM php:8.3-apache
ENV TZ=Europe/Paris \
    CE_DATA_DIR=/var/lib/conseilenergie \
    CE_LOG_DIR=/var/log/conseilenergie
RUN a2enmod rewrite headers expires deflate remoteip
COPY docker/vhost.conf /etc/apache2/sites-available/000-default.conf
COPY docker/php.ini /usr/local/etc/php/conf.d/zz-conseilenergie.ini
COPY --chmod=755 docker/entrypoint.sh /usr/local/bin/ce-entrypoint
COPY --from=build /app/dist/ /var/www/html/
RUN rm -f /var/www/html/.ovhconfig

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD curl -fsS -o /dev/null http://localhost/ || exit 1
ENTRYPOINT ["ce-entrypoint"]
CMD ["apache2-foreground"]
