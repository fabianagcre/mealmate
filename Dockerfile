# MealMate en un solo contenedor: la API NestJS sirve también la web compilada.
FROM node:22-slim AS build
WORKDIR /app
COPY . .
# Railway entrega el lockfile incompleto (es grande): se instala con npm install.
RUN rm -f package-lock.json && npm install --no-audit --no-fund \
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
