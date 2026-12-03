# Build App
FROM node:26.14.0-alpine AS app
WORKDIR /app
RUN npm install --global corepack@0.36.0 && corepack enable
COPY package.json yarn.lock .yarnrc.yml ./
RUN yarn install --immutable
COPY . .
RUN yarn build

# Expose App
FROM nginx:latest
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=app /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]