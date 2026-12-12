FROM node:23.1-alpine3.20 AS base
WORKDIR /app

ARG VITE_LICHESS_CLIENT_ID
ENV VITE_LICHESS_CLIENT_ID=$VITE_LICHESS_CLIENT_ID

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Build estático para local y producción
FROM base AS build
RUN npm run build

# === Local con Nginx (sin SSL) ===
FROM nginx:1.25.3-alpine AS local
COPY ./nginx/local.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

# === Producción con Nginx + SSL ===
FROM nginx:1.25.3-alpine AS production
COPY ./nginx/nginx.conf /etc/nginx/conf.d/default.conf
COPY ./nginx/common.conf /etc/nginx/conf.d/common.conf
COPY ./nginx/ssl_common.conf /etc/nginx/conf.d/ssl_common.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
EXPOSE 443
CMD ["nginx", "-g", "daemon off;"]

# === Desarrollo con hot reload (Vite) ===
FROM base AS development
ARG NODE_ENV=development
ENV NODE_ENV=$NODE_ENV
EXPOSE 3000
CMD ["npm", "start", "--", "--host", "0.0.0.0", "--port", "3000"]