# Bar Service Web Application

## Description

The bar management application is a project developed as part of an engineering thesis. The goal of the project was to develop a comprehensive system to assist bar management and provide new tools for both staff and customers. The application enables menu management, bill handling, customer feedback collection, and efficient order management.

## Technologies

- React
- HTML
- CSS
- JavaScript
- Firebase
- Bootstrap
- Axios

## Installation:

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
