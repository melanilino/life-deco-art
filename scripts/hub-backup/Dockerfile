FROM node:24-alpine@sha256:d8d97e479cdc64f052f81f129362168717c59783ade8dcc1abd22e1cca8dbd7c
WORKDIR /app
COPY *.mjs ./
USER node
ENV BACKUP_MODE=disabled
CMD ["node", "run.mjs"]
