# Bar Service Web Application

## 📌 Overview

This web application was developed as part of my engineering thesis. It is designed to support bars and similar establishments by streamlining order handling and improving both customer and staff experience. The platform allows for easy **menu management**, **bill tracking**, **customer feedback collection**, and **real-time order updates**.

The app helps eliminate manual processes, speeds up service, and introduces new features such as personalized orders or item suggestions, elevating the standard of customer interaction in hospitality settings.

## ⚙️ Features

- Digital, editable drink menu  
- Real-time order placement and status tracking  
- Automatic bill creation and archiving  
- Customer satisfaction feedback system  
- Admin view for menu and product demand analytics

## 🛠️ Technologies Used

- **React** – core frontend framework  
- **JavaScript** – application logic  
- **HTML & CSS** – layout and styling  
- **Bootstrap** – responsive UI components  
- **Axios** – HTTP requests  
- **Firebase** – backend (authentication, Firestore database, hosting)

## 🚀 Getting Started

1. Clone the repository.
2. Navigate to the project directory: cd bar_service_app.
3. Install dependencies: npm install.
4. Run the project: npm start.

## Cloudinary image upload

The test upload form on the 404 page uses a Cloudinary unsigned upload preset.

1. In Cloudinary, create an unsigned upload preset.
2. Create `.env.local` in the project root and set:

   ```text
   REACT_APP_CLOUDINARY_CLOUD_NAME=your_cloud_name
   REACT_APP_CLOUDINARY_UPLOAD_PRESET=your_unsigned_upload_preset
   ```

3. Restart the development server after changing `.env.local`.

The unsigned preset is intended for browser uploads. Never put a Cloudinary API
secret in a `REACT_APP_*` variable; those values are included in the frontend.

## You can visit this app on
### https://dragan-bar-page.web.app

## Author: 
### Radosław Draganek
