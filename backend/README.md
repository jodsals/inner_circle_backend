# Inner Circle S3 Proxy Backend

S3 Proxy Backend Service für die Inner Circle App. Dieser Service stellt eine sichere Abstraktionsschicht zwischen dem Flutter Frontend und AWS S3 bereit.

## Überblick

Der Backend-Service ermöglicht es, AWS S3-Operationen über eine REST API durchzuführen, ohne dass AWS-Credentials im Frontend gespeichert werden müssen. Alle Anfragen werden über JWT-Tokens authentifiziert.

## Features

- 🔒 JWT-basierte Authentifizierung mit Firebase ID Token Exchange
- ☁️ S3 Proxy für Upload, Delete, Presigned URLs
- 🔥 Firestore Integration für Expert Verification
- 🐳 Docker-ready für einfaches Deployment
- 🚀 Express.js Backend mit Node.js 20
- 📦 AWS SDK v3 Integration

## Architektur

```
Flutter App → Firebase Auth → Backend JWT Token → S3 Proxy → AWS S3
                                                 → Firestore
```

## Voraussetzungen

- Node.js 20 LTS oder höher
- npm oder yarn
- AWS Account mit S3 Bucket
- Firebase Project mit Admin SDK
- Docker (optional, für Container-Deployment)

## Installation

### 1. Dependencies installieren

```bash
cd backend
npm install
```

### 2. Environment Variables konfigurieren

Kopiere `.env.example` zu `.env`:

```bash
cp .env.example .env
```

Fülle die `.env` Datei mit deinen Credentials aus:

```env
# Server
NODE_ENV=production
PORT=3000

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRY=24h

# AWS S3
AWS_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
AWS_REGION=eu-central-1
AWS_BUCKET_NAME=innercircle-expert-docs

# Firebase
FIREBASE_PROJECT_ID=innercircle2025
FIREBASE_SERVICE_ACCOUNT_PATH=./firebase-service-account.json

# CORS
ALLOWED_ORIGINS=https://jodsals.github.io,http://localhost:5000

# File Upload
MAX_FILE_SIZE=10485760
```

### 3. Firebase Service Account

Lade die Firebase Service Account JSON-Datei herunter und speichere sie als `firebase-service-account.json` im `backend/` Verzeichnis.

So erhältst du die Datei:
1. Gehe zu Firebase Console → Project Settings → Service Accounts
2. Klicke auf "Generate New Private Key"
3. Speichere die Datei als `firebase-service-account.json`

## Lokale Entwicklung

### Mit npm

```bash
npm run dev
```

Der Server läuft standardmäßig auf `http://localhost:3000`.

### Mit Docker Compose

```bash
docker-compose up
```

## API Endpoints

### Authentifizierung

#### Token Exchange
```http
POST /api/v1/auth/token
Content-Type: application/json

{
  "firebaseIdToken": "eyJhbGciOiJSUzI1NiIs..."
}
```

Response:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": "24h"
}
```

### S3 Operations

Alle S3-Endpoints benötigen JWT Authentication:
```http
Authorization: Bearer <jwt-token>
```

#### Upload File
```http
POST /api/v1/s3/upload
Content-Type: multipart/form-data

folder: expert_verifications/user123
fileName: expert_verification_1234567890.pdf
file: <binary>
contentType: application/pdf
```

#### Get Presigned URL
```http
GET /api/v1/s3/presigned-url?folder=expert_verifications/user123&fileName=expert_verification_1234567890.pdf
```

#### Get Presigned URL from S3 Path
```http
POST /api/v1/s3/presigned-url-from-path
Content-Type: application/json

{
  "s3Path": "s3://innercircle-expert-docs/expert_verifications/user123/file.pdf",
  "expiryInSeconds": 3600
}
```

#### Delete File
```http
DELETE /api/v1/s3/document
Content-Type: application/json

{
  "folder": "expert_verifications/user123",
  "fileName": "expert_verification_1234567890.pdf"
}
```

#### Check File Existence
```http
GET /api/v1/s3/exists?folder=expert_verifications/user123&fileName=expert_verification_1234567890.pdf
```

### Health Check

```http
GET /health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2025-01-01T12:00:00.000Z",
  "service": "innercircle-s3-proxy",
  "version": "1.0.0"
}
```

## Deployment

### Docker Build

```bash
docker build -t innercircle-backend:v1.0.0 .
```

### Docker Run

```bash
docker run -p 3000:3000 \
  -e JWT_SECRET=your-secret \
  -e AWS_ACCESS_KEY_ID=your-key \
  -e AWS_SECRET_ACCESS_KEY=your-secret \
  -e FIREBASE_PROJECT_ID=innercircle2025 \
  -v $(pwd)/firebase-service-account.json:/app/firebase-service-account.json:ro \
  innercircle-backend:v1.0.0
```

### HAW ICC Deployment

1. **Image bauen und taggen:**
```bash
docker build -t innercircle-backend:v1.0.0 .
docker tag innercircle-backend:v1.0.0 [HAW-REGISTRY]/innercircle-backend:v1.0.0
```

2. **Push zu Registry:**
```bash
docker push [HAW-REGISTRY]/innercircle-backend:v1.0.0
```

3. **Deployment mit Environment Variables:**
   - Setze alle erforderlichen Environment Variables als Docker Secrets
   - Mount Firebase Service Account als Volume oder Secret
   - Konfiguriere Reverse Proxy für HTTPS
   - Aktiviere Health Check

## Sicherheit

### Best Practices

- ✅ JWT Tokens mit starkem Secret
- ✅ Presigned URLs mit kurzer Expiry (1 Stunde)
- ✅ File Type Validation (nur PDF)
- ✅ File Size Limit (10MB)
- ✅ CORS Whitelist
- ✅ Non-root Docker User
- ✅ Environment Variables für Secrets

### Wichtige Hinweise

- **Niemals** AWS Credentials im Code committen
- **Niemals** JWT Secret im Code committen
- **Niemals** Firebase Service Account im Code committen
- Alle sensiblen Daten gehören in `.env` oder Docker Secrets
- `.gitignore` ist bereits konfiguriert

## Testing

### Lokaler Test mit curl

1. **Health Check:**
```bash
curl http://localhost:3000/health
```

2. **Token Exchange:**
```bash
curl -X POST http://localhost:3000/api/v1/auth/token \
  -H "Content-Type: application/json" \
  -d '{"firebaseIdToken": "YOUR_FIREBASE_TOKEN"}'
```

3. **Upload File:**
```bash
curl -X POST http://localhost:3000/api/v1/s3/upload \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "folder=test" \
  -F "fileName=test.pdf" \
  -F "contentType=application/pdf" \
  -F "file=@/path/to/test.pdf"
```

## Projekt-Struktur

```
backend/
├── src/
│   ├── config/           # Konfigurationsdateien
│   │   ├── aws.config.js
│   │   ├── firebase.config.js
│   │   └── jwt.config.js
│   ├── middleware/       # Express Middleware
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   └── upload.middleware.js
│   ├── routes/           # API Routes
│   │   ├── auth.routes.js
│   │   ├── health.routes.js
│   │   └── s3.routes.js
│   ├── services/         # Business Logic
│   │   ├── s3.service.js
│   │   └── firestore.service.js
│   └── app.js            # Express App Setup
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Troubleshooting

### Port bereits in Verwendung
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :3000
kill -9 <PID>
```

### Firebase Admin SDK Fehler
- Überprüfe, ob `firebase-service-account.json` existiert
- Überprüfe Dateipfad in `.env`
- Überprüfe Firebase Project ID

### S3 Upload Fehler
- Überprüfe AWS Credentials
- Überprüfe S3 Bucket Name
- Überprüfe IAM Permissions (PutObject, GetObject, DeleteObject)

### CORS Fehler
- Füge Frontend-URL zu `ALLOWED_ORIGINS` hinzu
- Überprüfe, ob Origin-Header korrekt gesendet wird

## Lizenz

MIT

## Support

Bei Fragen oder Problemen erstelle ein Issue im Repository.
