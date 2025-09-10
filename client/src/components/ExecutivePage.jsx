import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { Grid, Paper, Typography, Box, TextField, CircularProgress, Alert, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete'; 

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

function ExecutivePage() {
  const [fields, setFields] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [numPages, setNumPages] = useState(null);
  const [activeAnnotation, setActiveAnnotation] = useState(null);

  useEffect(() => {
    const fetchFieldData = async () => {
      try {
        const response = await axios.post('http://localhost:5000/api/app_admin/fetch-create-table', {});
        setFields(response.data);
      } catch (err) {
        setError('Failed to fetch field data.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchFieldData();
  }, []);

  const handleDeleteField = async (idToDelete) => {
    try {
      await axios.delete(`http://localhost:5000/api/annotations/${idToDelete}`);
      
      setFields(prevFields => prevFields.filter(field => field._id !== idToDelete));
      
    } catch (err) {
      alert('Failed to delete the field.');
      console.error(err);
    }
  };

  const onDocumentLoadSuccess = ({ numPages }) => setNumPages(numPages);
  const handleFieldClick = (field) => setActiveAnnotation(field.annotation);

  if (isLoading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={5}>
        <Paper elevation={3} sx={{ p: 3, height: '85vh', overflowY: 'auto' }}>
          <Typography variant="h5" gutterBottom>Executive Form</Typography>
          <Box component="form" noValidate autoComplete="off">
            {fields.map(field => (
              // --- UPDATED FIELD WRAPPER ---
              <Box key={field._id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TextField
                  label={field.field_header}
                  name={field.field_name}
                  placeholder={field.placeholder}
                  type={field.types || 'text'}
                  fullWidth
                  margin="normal"
                  onClick={() => handleFieldClick(field)}
                  InputLabelProps={{ shrink: true }}
                />
                <IconButton 
                  aria-label="delete" 
                  onClick={() => handleDeleteField(field._id)}
                  sx={{ mt: 1 }} 
                >
                  <DeleteIcon />
                </IconButton>
              </Box>
            ))}
          </Box>
        </Paper>
      </Grid>
      <Grid item xs={12} md={7}>
        <Paper elevation={3} sx={{ height: '85vh', overflowY: 'auto', position: 'relative' }}>
          <Document file="/sample.pdf" onLoadSuccess={onDocumentLoadSuccess}>
            {Array.from(new Array(numPages || 0), (el, index) => (
              <div key={`page_${index + 1}`} style={{ position: 'relative' }}>
                <Page pageNumber={index + 1} />
                {activeAnnotation && activeAnnotation.page === (index + 1) && (
                  <div style={{
                    position: 'absolute',
                    border: '3px solid red',
                    backgroundColor: 'rgba(255, 0, 0, 0.2)',
                    left: `${activeAnnotation.bbox.x1}px`,
                    top: `${activeAnnotation.bbox.y1}px`,
                    width: `${activeAnnotation.bbox.x2 - activeAnnotation.bbox.x1}px`,
                    height: `${activeAnnotation.bbox.y2 - activeAnnotation.bbox.y1}px`,
                    pointerEvents: 'none'
                  }} />
                )}
              </div>
            ))}
          </Document>
        </Paper>
      </Grid>
    </Grid>
  );
}

export default ExecutivePage;