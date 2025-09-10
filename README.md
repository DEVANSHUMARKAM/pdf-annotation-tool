# PDF Annotation & Mapping Tool
This is a full-stack web application designed to transform static PDF documents into interactive, data-driven forms. The application allows users to upload a PDF, visually map fields by drawing annotations, and then generate a dynamic web form from these mappings. This project was completed as a technical assessment for the Junior Full Stack Developer role.

## Project Overview

The application is split into two primary user experiences:
- The Mapping Page: An administrative interface where a user can upload any PDF. The system converts the PDF pages into images, allowing the user to draw bounding boxes over specific areas (e.g., text fields, signature lines). Each box is then linked to metadata, such as a field name and type, which is then saved to a database.

- The Executive Page: A user-facing interface that fetches the saved mappings and dynamically generates a polished web form. The key feature is its interactivity: when a user clicks on a form field, the application instantly highlights the corresponding mapped area on a live preview of the original PDF, bridging the gap between the form data and its source document.

## Key Features
 - PDF Upload and Conversion: Securely handles PDF file uploads and processes them into high-quality JPEG images for each page using a robust Node.js backend.

 - Interactive Annotation Drawing: An intuitive front-end interface built with React that allows users to draw precise bounding boxes on the rendered PDF images.

 - Metadata Linking: A clean modal dialog (built with Material-UI) appears after an annotation is drawn, allowing the user to input critical field information like field_name and field_type.

 - Bulk Data Saving: All created annotations are sent to the backend in a single, efficient bulk request and stored in a MongoDB database.

 - Dynamic Form Generation: The Executive Page fetches saved annotation data and dynamically renders a clean, user-friendly web form.

 - Interactive PDF Highlighting: Clicking on any field in the dynamic form instantly highlights the corresponding mapped region on an embedded PDF viewer, providing immediate visual context.

 - Data Deletion: Users can delete annotations from both the Mapping Page (via an 'X' button on the annotation) and the Executive Page (via a delete icon next to each form field).

 - Professional UI: The application is styled with Material-UI, providing a modern, responsive, and intuitive user experience.

 ## How It Works (User Workflow)
### On the Mapping Page:
- Click "Choose File" to select a PDF document from your computer.

- Click the "Upload" button. The PDF pages will be rendered as images below.

- Click and drag your mouse over an area on any page image to draw an annotation box.

- When you release the mouse, a modal will appear. Enter the Field Name and select the Field Type. Click "Save".

- Repeat for all the fields you wish to map. You can delete an annotation by clicking the small red 'X' on its label.
- Once you are finished, click the "Save All Mappings" button to store all your work in the database.

### On the Executive Page:
- The page will automatically load all the mappings you previously saved and display them as a web form.

- The original PDF document will be displayed in a viewer on the right.

- Click on any form field (or its label). The PDF viewer will automatically highlight the corresponding region in red.

- You can delete a field and its corresponding annotation permanently by clicking the delete icon next to it.

## Technology Stack
This project was built using the MERN stack and other modern technologies.

### Frontend:

- React.js: A powerful JavaScript library for building user interfaces.

- Material-UI (MUI): A comprehensive component library for a polished and professional UI.

- React Router: For client-side routing between pages.

- Axios: For making HTTP requests to the backend API.

- react-pdf: For rendering the PDF document in the viewer.

### Backend:

- Node.js: A JavaScript runtime for the server.

- Express.js: A minimalist web framework for building the REST API.

- Mongoose: An ODM for interacting with the MongoDB database.

- Multer: For handling multipart/form-data, used for file uploads.

- node-poppler: A robust library for converting PDF files to images.

### Database:

- MongoDB: A NoSQL document database, perfect for storing the flexible JSON-like annotation data.

### Setup and Installation
- To run this project locally, please follow these steps:

### Prerequisites
- Node.js (v16 or later)

- npm

- MongoDB installed and running on its default port (27017).

### 1. Clone the Repository
```
git clone [https://github.com/DEVANSHUMARKAM/pdf-annotation-tool.git]
cd pdf-annotation-tool
```

### 2. Set Up the Backend

```
# Navigate to the server directory
cd server

# Install dependencies
npm install

# Start the server (runs on http://localhost:5000)
npm start

```
The server should connect to MongoDB successfully.

### 3. Set Up the Frontend
```
# Open a new terminal and navigate to the client directory
cd client

# Install dependencies
npm install

# Start the React development server (runs on http://localhost:5173)
npm run dev

```

After completing these steps, you can open your browser to http://localhost:5173 to view the application.
