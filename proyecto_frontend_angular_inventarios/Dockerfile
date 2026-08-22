FROM node:24-alpine as build-stage

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build


FROM nginx:alpine
COPY --from=build-stage /usr/src/app/dist/proyecto_frontend_angular_inventarios/browser /usr/share/nginx/html

EXPOSE 80