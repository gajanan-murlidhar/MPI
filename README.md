# Smart Vehicle Monitoring System

A full-stack web application to monitor vehicles in real-time using GPS + GSM.

## Features
- Admin dashboard with live map, vehicle list, stats
- Driver profile with speed history, location, violations
- Driver's own dashboard
- Automatic violation detection (overspeeding, signal)
- Penalty tracking system
- Arduino GSM data endpoint

---

## Project Structure

```
smart-vehicle-monitor/
├── backend/          Node.js + Express API
├── frontend/         React app
└── README.md
```

---

## Step 1 — Firebase Setup

1. Go to https://console.firebase.google.com
2. Create a new project
3. Go to **Firestore Database** → Create database (start in test mode)
4. Go to **Project Settings** → **Service Accounts** → Generate new private key
5. Download the JSON file — you'll need values from it

---

## Step 2 — Backend Setup

```bash
cd backend
cp .env.example .env
```

Edit `.env` and fill in your Firebase values from the downloaded JSON:
```
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@your-project.iam.gserviceaccount.com
JWT_SECRET=any_random_secret_string
SPEED_LIMIT=60
```

Install and run:
```bash
npm install
npm run dev
```

Server runs on http://localhost:5000

### Create first admin user
After server is running, open browser and visit:
```
POST http://localhost:5000/api/auth/seed-admin
```
Or use curl:
```bash
curl -X POST http://localhost:5000/api/auth/seed-admin
```
This creates: **username: admin / password: admin123**

---

## Step 3 — Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm start
```

Frontend runs on http://localhost:3000

---

## Step 4 — Arduino GSM Setup

Your SIM800L sends HTTP POST to:
```
POST http://your-server-ip:5000/api/data
Content-Type: application/json

{
  "vehicle_id": "MH09AB1234",
  "speed": 67.5,
  "lat": 16.8524,
  "lng": 74.5815
}
```

### Arduino Code (add to your existing code)
```cpp
// After getting GPS speed and location:
void sendToServer(float speed, float lat, float lng) {
  String vehicleId = "MH09AB1234"; // Change this
  String serverIP = "your.server.ip"; // Change this

  String json = "{\"vehicle_id\":\"" + vehicleId + "\",";
  json += "\"speed\":" + String(speed, 2) + ",";
  json += "\"lat\":" + String(lat, 6) + ",";
  json += "\"lng\":" + String(lng, 6) + "}";

  sim800l.println("AT+HTTPINIT");
  delay(500);
  sim800l.println("AT+HTTPPARA=\"CID\",1");
  delay(500);
  sim800l.println("AT+HTTPPARA=\"URL\",\"http://" + serverIP + ":5000/api/data\"");
  delay(500);
  sim800l.println("AT+HTTPPARA=\"CONTENT\",\"application/json\"");
  delay(500);
  sim800l.println("AT+HTTPDATA=" + String(json.length()) + ",5000");
  delay(1000);
  sim800l.print(json);
  delay(3000);
  sim800l.println("AT+HTTPACTION=1");
  delay(3000);
  sim800l.println("AT+HTTPTERM");
}
```

---

## Firestore Collections (auto-created)

| Collection | Description |
|---|---|
| `users` | Admin and driver accounts |
| `vehicles` | Vehicle + driver info, live location/speed |
| `violations` | All violations with penalty status |
| `speed_logs` | Speed history per vehicle |

---

## API Endpoints

| Method | Route | Access |
|---|---|---|
| POST | /api/auth/login | Public |
| POST | /api/data | Public (Arduino) |
| GET | /api/vehicles | Auth |
| GET | /api/vehicles/:id | Auth |
| POST | /api/vehicles | Admin |
| GET | /api/violations | Admin |
| GET | /api/violations/vehicle/:id | Auth |
| PATCH | /api/violations/:id/penalty | Admin |
| GET | /api/stats/dashboard | Admin |

---

## Deploying to Production

**Backend:** Deploy to Railway.app (free)
1. Push backend folder to GitHub
2. Connect Railway to repo
3. Add environment variables in Railway dashboard

**Frontend:** Deploy to Vercel (free)
1. Push frontend folder to GitHub
2. Connect Vercel to repo
3. Set `REACT_APP_API_URL=https://your-railway-url.up.railway.app/api`
