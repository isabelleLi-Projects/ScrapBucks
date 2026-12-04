# ScrapBucks

ScrapBucks is a mobile application that connects customers with collectors who can pick up recyclable materials.

## Technologies

- Frontend: TypeScript, React Native, Expo
- Backend: TypeScript, Node.js, NestJS
- Database: MySQL
- Photo storage: Cloudinary

## Project Structure

```text
ScrapBucks/
├── mobile/     # React Native and Expo frontend
├── backend/    # NestJS backend API
└── database/   # SQL schema and recycling data files
```

## Requirements

- Node.js and npm
- MySQL
- Expo-compatible development tools
- Expo Go or an Android/iOS emulator

## Database Setup

Start MySQL, then run the SQL schema file:

```bash
mysql -u YOUR_USERNAME -p < sql/schema.sql
```

Insert the recycling data:

```bash
npx ts-node src/testRecyclingSyncData.ts
```

## Running the Backend

Open a terminal and run:

```bash
cd backend
npm install
npm run start:dev
```

## Running the Frontend

Open a second terminal and run:

```bash
cd mobile
npm install
npx expo start
```

Scan the QR code with Expo Go or use an emulator.

## Running the Application

The frontend and backend must run at the same time:

- Terminal 1: run the backend from the `backend` folder.
- Terminal 2: run the frontend from the `mobile` folder.

When using a physical device, the frontend may need to use the computer’s local IP address instead of `localhost`.

## Main Features

- User registration and login
- Customer and collector views
- Creating, viewing, editing, and deleting posts
- Uploading and displaying photos
- Viewing recycling locations on a map
- Accepting and cancelling pickups
- Refreshing data after changes

## Environment Variables

Create the required environment files for the backend and mobile application. Replace the placeholder values with your own MySQL and Cloudinary credentials.

Backend:

```env
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=scrapbucks_db
DB_PORT=3306

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

CALRECYCLE_DATA_URL=https://www2.calrecycle.ca.gov/WhereToRecycle/Home/_FetchMapData
```

Mobile:
```env
EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_IP:3000
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_cloudinary_upload_preset
```

Do not commit passwords, API keys, or other private credentials to GitHub.

## Troubleshooting

If the mobile application cannot connect to the backend:

1. Confirm that the backend is running.
2. Check that the API URL is correct.
3. Replace `localhost` with the computer’s local IP address when using a physical phone.
4. Confirm that both devices use the same Wi-Fi network.
5. Check that MySQL is running.