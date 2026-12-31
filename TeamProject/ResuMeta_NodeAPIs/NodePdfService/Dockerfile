FROM node:24-alpine
RUN apk upgrade --no-cache && apk add --no-cache weasyprint font-liberation
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
COPY . .
USER node
EXPOSE 8081
CMD ["node", "index.js"]
