# Alok 3D Prints & Keychains — MERN E-Commerce Application

A production-ready, secure, and mobile-first MERN stack e-commerce & product catalog web application for a **Keychain & 3D Printing business**, featuring a Meesho-inspired catalog UI, dual MongoDB + WhatsApp order flow, custom 3D printing request form, and a JWT-protected Admin Dashboard.

---

## Complete Folder Structure

```text
Alok Dojo/
├── client/                         # React (Vite) + Tailwind CSS Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Footer.jsx
│   │   │   ├── Navbar.jsx          # Right-aligned nav: Home, Dashboard, Customization, Contact
│   │   │   ├── OrderModal.jsx      # Quantity selector, live INR total, MongoDB + WhatsApp flow
│   │   │   └── ProductCard.jsx     # Meesho-style card with INR price, discount & stock pills
│   │   ├── config/
│   │   │   └── siteConfig.js       # Easily editable WhatsApp, Socials, Address & Map URLs
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx  # Inventory (+ / - quick stock), Pre-Order toggle, Orders
│   │   │   ├── AdminLogin.jsx
│   │   │   ├── Contact.jsx         # Social cards + Interactive Map-style Address Card
│   │   │   ├── Customization.jsx   # Custom 3D Print request form (MongoDB + WhatsApp)
│   │   │   └── Home.jsx            # Hero, category pills, search bar, product grid
│   │   ├── services/
│   │   │   └── api.js              # Axios instance with JWT interceptor
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                         # Node.js + Express + MongoDB Backend
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── customRequestController.js
│   │   ├── orderController.js
│   │   └── productController.js
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT protection for /api/admin/*
│   │   ├── errorMiddleware.js
│   │   └── validateMiddleware.js
│   ├── models/
│   │   ├── Admin.js
│   │   ├── CustomRequest.js
│   │   ├── Order.js
│   │   └── Product.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── customRequestRoutes.js
│   │   ├── orderRoutes.js
│   │   └── productRoutes.js
│   ├── seed/
│   │   └── seedData.js             # Seeds initial Admin user & sample 3D/Keychain products
│   ├── .env.example
│   ├── package.json
│   └── server.js                   # Helmet, strict CORS, rate-limiting, mongo-sanitize
└── README.md
```

---

## Local Development Setup

### 1. Backend Setup (`/server`)
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env` with your MongoDB Atlas URI and a strong `JWT_SECRET`. Then seed the database:
```bash
npm run seed
npm run dev
```
The API will run on `http://localhost:5000`.

### 2. Frontend Setup (`/client`)
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
The frontend will run on `http://localhost:5173`.

### 3. Customize Your Business Details
Open `client/src/config/siteConfig.js` and update:
- `brandName`, `whatsappNumber`, `supportPhone`, `supportEmail`
- `socialLinks` (Instagram, Facebook, YouTube, WhatsApp)
- `address` (`line1`, `line2`, `city`, `state`, `pincode`, `mapEmbedUrl`, `directionsUrl`)

---

## Step-by-Step Deployment Instructions

### Step 1: Database (MongoDB Atlas)
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, allow access from `0.0.0.0/0` (or your backend host's IP).
4. Copy the connection string (`MONGO_URI`) and replace `<username>` and `<password>`.

### Step 2: Backend Deployment (Render / Railway)
1. Push your code to GitHub.
2. Create a new **Web Service** on [Render](https://render.com) or [Railway](https://railway.app) pointing to the `server/` directory.
3. Set **Build Command**: `npm install`
4. Set **Start Command**: `npm start`
5. Add Environment Variables:
   - `NODE_ENV=production`
   - `MONGO_URI=<your_atlas_uri>`
   - `JWT_SECRET=<your_32+_char_random_secret>`
   - `CLIENT_URL=https://your-frontend-domain.vercel.app`
   - `ADMIN_EMAIL=admin@yourdomain.com`
   - `ADMIN_PASSWORD=<strong_password>`
   - `ADMIN_WHATSAPP_NUMBER=919876543210`
6. Run `npm run seed` once via the Render/Railway shell (or locally pointing to the Atlas URI) to create your Admin account and initial products.

### Step 3: Frontend Deployment (Vercel / Netlify)
1. Import your GitHub repository into [Vercel](https://vercel.com) or [Netlify](https://netlify.com).
2. Set the **Root Directory** to `client`.
3. Set **Build Command**: `npm run build` and **Output Directory**: `dist`.
4. Add Environment Variable:
   - `VITE_API_URL=https://your-backend-service.onrender.com/api`
5. Deploy!
