FROM mcr.microsoft.com/playwright:v1.66.1-jammy
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY index.js ./
CMD ["node","index.js"]