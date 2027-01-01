FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY public ./public
COPY src ./src
ARG REACT_APP_API_URL=http://localhost:8080
ARG REACT_APP_GOOGLE_CLIENT_ID
ARG REACT_APP_GITHUB_CLIENT_ID
ARG REACT_APP_FACEBOOK_CLIENT_ID
# Serve from / here; package.json "homepage" is only for GitHub Pages.
RUN PUBLIC_URL=/ npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html
