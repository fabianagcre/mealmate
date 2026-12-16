# MealMate en un solo contenedor: la API NestJS sirve también la web compilada.
FROM node:22-slim AS build
WORKDIR /app
COPY . .
# Railway a veces no envía el lockfile al construir: en ese caso se instala sin él.
RUN if [ -f package-lock.json ]; then npm ci --no-audit --no-fund; else npm install --no-audit --no-fund; fi \
 && npm run build -w @mealmate/api \
 && npm run build -w @mealmate/web

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production \
    WEB_DIST=/app/apps/web/dist \
    PRICES_FILE=/app/deploy/precios.json \
    PLANS_FILE=/app/data/plans.json
COPY --from=build /app /app
RUN mkdir -p /app/data
WORKDIR /app/apps/api
EXPOSE 3000
CMD ["node", "dist/main.js"]
