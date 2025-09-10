const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const pdfRoutes = require('./routes/pdfRoutes');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.use('/outputs', express.static('outputs'));

app.use('/api', pdfRoutes);

// Database Connection
mongoose.connect('mongodb://localhost:27017/pdf_annotator', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully.'))
.catch(err => console.error('MongoDB connection error:', err));

// API Routes
app.use('/api', pdfRoutes);

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});