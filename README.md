# 🍃 FoodSave AI
### Smart Surplus Food Donation and Redistribution Platform

**Turning Surplus Food into Smiles.**

FoodSave AI is an AI-assisted food donation and redistribution platform designed to reduce food wastage by connecting restaurants, hotels, bakeries, food donors and NGOs through a single digital platform.

The platform enables donors to list surplus food, helps NGOs discover and accept suitable donations, and allows administrators to monitor the complete donation process.

---

## 🌍 Problem Statement

Every day, restaurants, hotels, bakeries and event organizers have surplus food that often goes to waste. At the same time, NGOs and charitable organizations struggle to identify and collect available food donations efficiently.

Traditional food donation processes often depend on phone calls, manual communication and unorganized coordination.

FoodSave AI aims to solve this problem by creating a centralized digital platform for efficient food donation management and redistribution.

## 💡 Our Solution

FoodSave AI provides a smart platform where:

- Food donors can register and list surplus food.
- NGOs can discover available food donations.
- NGOs can accept suitable donations and coordinate collection.
- Donors can track donation status.
- Administrators can manage users and monitor donation activities.
- Intelligent matching can recommend suitable NGOs based on location, quantity and collection requirements.

## 🎯 Project Objectives

1. Reduce food wastage through organized redistribution.
2. Connect food donors with nearby NGOs.
3. Simplify food donation and collection processes.
4. Improve transparency in donation tracking.
5. Prioritize urgent food donations.
6. Use intelligent matching to improve donation coordination.

## ✨ Key Features

### 1. User Authentication
- User registration and login.
- Role-based access for donors, NGOs and administrators.
- Secure authentication.

### 2. Donor Dashboard
- Add surplus food donations.
- Enter food name, category and quantity.
- Specify preparation time and collection deadline.
- Add pickup location.
- Track donation status.

### 3. NGO Dashboard
- View available food donations.
- Search and filter donations.
- View donation details.
- Accept suitable donations.
- Track collection status.

### 4. AI-Assisted Smart Matching
- Recommend suitable NGOs.
- Consider location and collection distance.
- Match available quantity with NGO capacity.
- Prioritize donations according to collection deadlines.

### 5. Admin Dashboard
- Manage donors and NGOs.
- Monitor donation activities.
- Track pending and completed donations.
- View platform statistics.

### 6. Notification System
- Donation acceptance updates.
- Collection status updates.
- Important platform notifications.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Tailwind CSS | UI styling |
| Supabase | Backend services |
| PostgreSQL | Database |
| Supabase Auth | Authentication |
| JavaScript | Application logic |
| Recharts | Data visualization |
| Leaflet | Interactive maps |
| Vercel / Replit | Deployment |

## 🏗️ System Architecture

```text
             FOODSave AI
                  |
          React Frontend
                  |
        -------------------
        |        |        |
      Donor     NGO     Admin
        |        |        |
        -------------------
                  |
           Supabase Backend
                  |
        -------------------
        |        |        |
      Auth    Database  Storage
                  |
          Smart Matching
                  |
        Donation Management
                  |
          Status Updates
```

## 🔄 Working Workflow

1. A restaurant or food donor registers on the platform.
2. The donor logs in and submits surplus food details.
3. The donation is stored in the database.
4. Registered NGOs can view available donations.
5. The platform recommends suitable NGOs.
6. An NGO accepts a donation.
7. The donor receives an acceptance notification.
8. Food collection is coordinated.
9. The donation status is updated to completed.

## 🗄️ Database Structure

The application can use the following database tables:

| Table | Description |
|---|---|
| users | Stores user information and roles |
| donations | Stores food donation details |
| ngos | Stores NGO information |
| donation_requests | Stores NGO acceptance requests |
| notifications | Stores user notifications |
| collection_records | Stores collection information |

## 🚀 Installation and Setup

### Prerequisites

Install the following:

- Node.js
- npm
- Git
- Supabase account

### Step 1: Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Open the project

```bash
cd FoodSave-AI
```

### Step 3: Install dependencies

```bash
npm install
```

### Step 4: Configure environment variables

Create a `.env` file in the project root.

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

Use the actual project URL and publishable key from your Supabase project settings. Never expose your service-role key in frontend code.

### Step 5: Start the development server

```bash
npm run dev
```

### Step 6: Open the website

Visit:

```text
http://localhost:5173
```

## 🔐 Security

- Secure user authentication.
- Role-based access control.
- Database access policies using Supabase Row Level Security.
- Input validation.
- Protected administrative operations.
- Secure handling of user information.

## 📊 Expected Impact

FoodSave AI aims to:

- Reduce avoidable food wastage.
- Improve coordination between donors and NGOs.
- Increase accessibility to surplus food donations.
- Improve donation tracking and transparency.
- Encourage responsible food redistribution.

Actual impact should be measured using verified donation and collection records.

## 🔮 Future Enhancements

- Advanced AI-powered NGO recommendations.
- Real-time location-based matching.
- Food image classification.
- Live delivery tracking.
- SMS and WhatsApp notifications.
- Demand forecasting.
- Multilingual support.
- Integration with verified food distribution organizations
