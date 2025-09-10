const mongoose = require('mongoose');

const annotationSchema = new mongoose.Schema({
  process: { type: Number, required: true },
  form_id: { type: Number, required: true },
  field_id: { type: Number, required: true },
  field_name: { type: String, required: true },
  field_header: { type: String },
  bbox: { type: [Number], required: true }, 
  page: { type: Number, required: true },
  scale: { type: Number, default: 1.0 },
  field_type: { type: String, required: true },
  metadata: { type: mongoose.Schema.Types.Mixed } 
});

module.exports = mongoose.model('Annotation', annotationSchema);