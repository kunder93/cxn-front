FROM node:24-alpine AS base
WORKDIR /app

ARG VITE_LICHESS_CLIENT_ID
ENV VITE_LICHESS_CLIENT_ID=$VITE_LICHESS_CLIENT_ID

ARG VITE_API_BASE_URL=http://localhost:8080
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# === Build estático ===
FROM base AS build
RUN npm run build

# === Desarrollo con hot reload (Vite) ===
FROM base AS development
ENV NODE_ENV=development
EXPOSE 3000
CMD ["npm", "start", "--", "--host", "0.0.0.0", "--port", "3000"]

# === Local con Nginx (sin SSL) ===
FROM nginx:stable-alpine AS local
COPY ./nginx/local.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

# === Producción con Nginx + SSL (stage por defecto) ===
FROM nginx:stable-alpine AS production
COPY ./nginx/nginx.conf /etc/nginx/conf.d/default.conf
COPY ./nginx/common.conf /etc/nginx/conf.d/common.conf
COPY ./nginx/ssl_common.conf /etc/nginx/conf.d/ssl_common.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
EXPOSE 443
CMD ["nginx", "-g", "daemon off;"]
