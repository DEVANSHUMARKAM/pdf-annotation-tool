import React, { useState } from 'react';
import axios from 'axios';
import { Button, Paper, Typography, Box, Alert } from '@mui/material';
import AnnotationModal from './AnnotationModal';

function PdfUpload() {
  const [file, setFile] = useState(null);
  const [imageUrls, setImageUrls] = useState([]);
  const [error, setError] = useState('');
  const [annotations, setAnnotations] = useState({});
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentBox, setCurrentBox] = useState(null);
  const [editingAnnotation, setEditingAnnotation] = useState(null);
  const [activePageIndex, setActivePageIndex] = useState(null);

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
    setImageUrls([]);
    setAnnotations({});
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file first.');
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    try {
      const response = await axios.post('http://localhost:5000/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setImageUrls(response.data.imageUrls);
      setError('');
    } catch (err) {
      setError('Error uploading file. Please try again.');
      console.error(err);
    }
  };

  const handleDeleteAnnotation = async (annotationToDelete) => {
    const idToDelete = annotationToDelete._id || annotationToDelete.id;

    setAnnotations(prev => {
        const pageAnnotations = (prev[annotationToDelete.page] || []).filter(a => (a._id || a.id) !== idToDelete);
        return { ...prev, [annotationToDelete.page]: pageAnnotations };
    });

    //  delete request
    if (annotationToDelete._id) {
        try {
            await axios.delete(`http://localhost:5000/api/annotations/${annotationToDelete._id}`);
        } catch (err) {
            alert('Failed to delete annotation from the server. Please refresh.');
            console.error(err);
        }
    }
  };

  const handleMouseDown = (e) => {
    if (e.target.className.includes('annotation-overlay') === false || editingAnnotation) return;
    setActivePageIndex(e.target.dataset.pageIndex);
    setIsDrawing(true);
    const { offsetX, offsetY } = e.nativeEvent;
    setCurrentBox({ x1: offsetX, y1: offsetY, x2: offsetX, y2: offsetY });
  };

  const handleMouseMove = (e) => {
    if (!isDrawing || !currentBox) return;
    const { offsetX, offsetY } = e.nativeEvent;
    setCurrentBox(prev => ({ ...prev, x2: offsetX, y2: offsetY }));
  };

  const handleMouseUp = () => {
    if (!isDrawing || !currentBox) return;
    setIsDrawing(false);
    const pageIndex = activePageIndex;
    const newAnnotation = {
      id: Date.now(),
      page: parseInt(pageIndex),
      x1: Math.min(currentBox.x1, currentBox.x2),
      y1: Math.min(currentBox.y1, currentBox.y2),
      width: Math.abs(currentBox.x1, currentBox.x2),
      height: Math.abs(currentBox.y1, currentBox.y2),
    };
    setEditingAnnotation(newAnnotation);
    setCurrentBox(null);
  };

  const handleSaveAnnotation = (updatedAnnotation) => {
    const pageIndex = updatedAnnotation.page;
    setAnnotations(prev => {
      const pageAnnotations = prev[pageIndex] || [];
      const existingIndex = pageAnnotations.findIndex(a => a.id === updatedAnnotation.id);
      if (existingIndex > -1) {
        pageAnnotations[existingIndex] = updatedAnnotation;
      } else {
        pageAnnotations.push(updatedAnnotation);
      }
      return { ...prev, [pageIndex]: pageAnnotations };
    });
    setEditingAnnotation(null);
  };

  const handleCancelAnnotation = () => {
    setEditingAnnotation(null);
  };

  const handleSaveAll = async () => {
    const allAnnotations = Object.values(annotations).flat();
    if (allAnnotations.length === 0) {
      alert("No annotations to save.");
      return;
    }
    const payload = allAnnotations.map((anno, index) => ({
      process: 49,
      form_id: 20,
      field_id: 125 + index,
      field_name: anno.fieldName,
      field_header: `Header for ${anno.fieldName}`,
      bbox: [anno.x1, anno.y1, anno.x1 + anno.width, anno.y1 + anno.height],
      page: anno.page + 1,
      scale: 1.0,
      field_type: anno.fieldType,
      metadata: { required: false }
    }));
    try {
      await axios.post('http://localhost:5000/api/pdf-annotation-mappings/bulk', payload);
      alert('Annotations saved successfully!');
    } catch (err) {
      alert('Failed to save annotations.');
      console.error(err);
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 4 }}>
      <Typography variant="h4" component="h2" gutterBottom>
        PDF Annotation Tool
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Button variant="outlined" component="label">
          Choose File
          <input type="file" hidden accept="application/pdf" onChange={handleFileChange} />
        </Button>
        <Typography variant="body1">{file ? file.name : 'No file chosen'}</Typography>
        <Button onClick={handleUpload} variant="contained">Upload</Button>
        <Button onClick={handleSaveAll} variant="contained" color="success">
          Save All Mappings
        </Button>
      </Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <AnnotationModal 
        annotation={editingAnnotation}
        onSave={handleSaveAnnotation}
        onCancel={handleCancelAnnotation}
      />
      <Box sx={{ mt: 3, pt: 3, borderTop: 1, borderColor: 'divider' }}>
        {imageUrls.map((url, index) => (
          <div key={index} style={{ position: 'relative', marginBottom: '10px', border: '1px solid #ccc', display: 'inline-block' }}>
            <img src={url} alt={`Page ${index + 1}`} style={{ maxWidth: '100%', display: 'block' }} />
            <div
              className="annotation-overlay"
              data-page-index={index}
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', cursor: 'crosshair' }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {(annotations[index] || []).map((anno) => (
                <div key={anno.id || anno._id} style={{
                  position: 'absolute',
                  border: '2px solid #1976d2',
                  backgroundColor: 'rgba(25, 118, 210, 0.2)',
                  left: anno.x1,
                  top: anno.y1,
                  width: anno.width,
                  height: anno.height,
                }}>
                  <span style={{ position: 'absolute', display: 'flex', alignItems: 'center', top: -22, left: -2, backgroundColor: '#1976d2', color: 'white', padding: '2px 4px', fontSize: '12px', borderRadius: '4px' }}>
                    {anno.fieldName}
                    <button 
                      onClick={() => handleDeleteAnnotation(anno)}
                      style={{ background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: '16px', height: '16px', marginLeft: '5px', cursor: 'pointer', lineHeight: '14px', fontSize: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      X
                    </button>
                  </span>
                </div>
              ))}
              {isDrawing && currentBox && (
                <div style={{
                  position: 'absolute',
                  border: '2px dashed red',
                  left: Math.min(currentBox.x1, currentBox.x2),
                  top: Math.min(currentBox.y1, currentBox.y2),
                  width: Math.abs(currentBox.x1, currentBox.x2),
                  height: Math.abs(currentBox.y1, currentBox.y2),
                }} />
              )}
            </div>
          </div>
        ))}
      </Box>
    </Paper>
  );
}

export default PdfUpload;