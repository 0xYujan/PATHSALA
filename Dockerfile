# Builds the website, then puts it on the same server as the backend.
FROM node:22-alpine AS website
WORKDIR /site
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.js ./
COPY public public
COPY src src
RUN VITE_API_URL=/api npm run build

FROM python:3.12-slim
WORKDIR /server
COPY Backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY Backend/app app
COPY --from=website /site/dist /website
RUN useradd --no-create-home server && mkdir -p /data/uploads && chown server /data/uploads
USER server
ENV APP_ENV=production WEBSITE_DIR=/website MEDIA_DIR=/data/uploads PYTHONUNBUFFERED=1
EXPOSE 8000
# Only Caddy can reach this port, so the visitor's address that Caddy passes on can be trusted.
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers", "--forwarded-allow-ips", "*"]
