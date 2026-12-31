FROM node:24-alpine
RUN apk upgrade --no-cache && apk add --no-cache weasyprint font-liberation
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY . .
USER node
EXPOSE 8081
CMD ["node", "index.js"]
