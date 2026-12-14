FROM node:22-alpine

WORKDIR /app

# Copy only the zero-dependency SIAGA KITA web application
COPY package.json ./
COPY web ./web

# Ensure writable data, cache, and uploads directories for non-root UID 1000 (Hugging Face Spaces)
RUN mkdir -p /app/web/data /app/web/uploads /app/web/cache \
 && chown -R node:node /app

USER node

ENV PORT=7860
ENV HOST=0.0.0.0
ENV TRUST_PROXY=1

EXPOSE 7860

CMD ["node", "web/server.mjs"]
