FROM node:20-alpine
WORKDIR /app
COPY package.json ./
COPY ../../shared ./shared
RUN npm install --production
COPY src ./src
EXPOSE 3000
CMD ["node", "src/index.js"]
