import React, { useState, useEffect } from 'react';
import { Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions, Select, MenuItem, FormControl, InputLabel } from '@mui/material';

function AnnotationModal({ annotation, onSave, onCancel }) {
  const [fieldName, setFieldName] = useState('');
  const [fieldType, setFieldType] = useState('CharField');

  useEffect(() => {
    if (annotation) {
      setFieldName(annotation.fieldName || '');
      setFieldType(annotation.fieldType || 'CharField');
    }
  }, [annotation]);

  const handleSave = () => {
    onSave({ ...annotation, fieldName, fieldType });
  };

  return (
    <Dialog open={!!annotation} onClose={onCancel}>
      <DialogTitle>Annotation Details</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="Field Name"
          type="text"
          fullWidth
          variant="standard"
          value={fieldName}
          onChange={(e) => setFieldName(e.target.value)}
          placeholder="e.g., Application_Date"
        />
        <FormControl fullWidth variant="standard" sx={{ mt: 2 }}>
          <InputLabel>Field Type</InputLabel>
          <Select
            value={fieldType}
            onChange={(e) => setFieldType(e.target.value)}
          >
            <MenuItem value="CharField">Text</MenuItem>
            <MenuItem value="DateField">Date</MenuItem>
            <MenuItem value="IntegerField">Number</MenuItem>
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>Cancel</Button>
        <Button onClick={handleSave} variant="contained">Save</Button>
      </DialogActions>
    </Dialog>
  );
}

export default AnnotationModal;