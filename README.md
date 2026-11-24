# ApiCenar

API REST (Node.js + Express + MongoDB) del proyecto final de ITLA.

## 1. Base de datos

Necesitas un MongoDB en `127.0.0.1:27017`. Cada quien usa el suyo, en su computadora.

**Opción A: Docker**
```bash
docker run -d --name apicenar-mongo -p 27017:27017 -v apicenar_mongo_data:/data/db --restart unless-stopped mongo:7
```
Luego: `docker start apicenar-mongo` para arrancar y `docker stop apicenar-mongo` para apagar.

**Opción B: MongoDB instalado**
Instala MongoDB Community Server (como servicio) y, si quieres, MongoDB Compass.

## 2. Instalación

```bash
git clone <url-del-repo>
cd apicenar
npm install
```

Crea tus archivos de entorno a partir de la plantilla (no se suben a Git):

```bash
copy .env.example .env.development
copy .env.example .env.qa
```

En `.env.qa` cambia el nombre de la base: `apicenar_dev` por `apicenar_qa`.

## 3. Datos iniciales y arranque

```bash
npm run seed       # crea los 4 roles y el admin por defecto (base development)
npm run seed:qa    # lo mismo en la base qa
npm run dev        # API en development -> http://localhost:3000
npm run qa         # API en qa
```

Admin por defecto: `admin` / `Admin123*`.

## 4. Git

- `main`: solo la entrega. `develop`: integración.
- Cada módulo en su rama: `feature/<modulo>`. Todo entra a `develop` por Pull Request.
- Haz `git pull origin develop` al empezar el día.
- Nunca subas `.env.*` ni `node_modules`.