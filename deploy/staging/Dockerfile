# The staging copy: the server from one branch with the website from another.
# staging.sh fills the build folder. See STAGING.md.
FROM node:22-alpine

ENV NODE_ENV=production HOST=0.0.0.0 PORT=6565 \
    CSY_STATE_FILE=/app/private-data/multiplayer-state.json

WORKDIR /app

COPY --chown=node:node server/package.json server/package-lock.json ./
RUN npm ci --omit=dev

COPY --chown=node:node server/ ./
COPY site/ /tmp/site/
COPY staging/ /opt/staging/

ARG STAGING_LABEL="Staging"
RUN node /opt/staging/prepare-site.js /tmp/site /app "$STAGING_LABEL" \
    && rm -rf /tmp/site \
    && mkdir -p /app/private-data \
    && chown -R node:node /app

USER node
EXPOSE 6565

CMD ["sh", "-c", "node scripts/migrate.js && exec node -r /opt/staging/gate.js server.js"]
