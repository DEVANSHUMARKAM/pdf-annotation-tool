const express = require('express');
const multer = require('multer');
const { Poppler } = require('node-poppler');
const path = require('path');
const fs = require('fs');
const Annotation = require('../models/Annotation');

const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = 'uploads/';
        fs.mkdirSync(uploadPath, { recursive: true });
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});
const upload = multer({ storage: storage });

router.post('/upload', upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded.' });
    }
    const pdfPath = req.file.path;
    const outputDir = path.join(__dirname, '../outputs');
    fs.mkdirSync(outputDir, { recursive: true });

    const poppler = new Poppler();
    const outputFilePrefix = path.basename(pdfPath, path.extname(pdfPath));
    const options = { jpegFile: true, firstPageToConvert: 1, lastPageToConvert: 0 };
    
    try {
        const outputFile = path.join(outputDir, outputFilePrefix);
        await poppler.pdfToCairo(pdfPath, outputFile, options);
        
        const files = fs.readdirSync(outputDir);
        const imageFiles = files.filter(file => file.startsWith(outputFilePrefix) && file.endsWith('.jpg'));
        const imageUrls = imageFiles.map(file => `http://localhost:5000/outputs/${file}`);
        
        res.status(200).json({
            message: 'File converted successfully!',
            process_id: Date.now(),
            imageUrls: imageUrls
        });
    } catch (error) {
        console.error('Conversion error:', error);
        res.status(500).json({ error: 'Failed to convert PDF.' });
    }
});

// POST /api/pdf-annotation-mappings/bulk
router.post('/pdf-annotation-mappings/bulk', async (req, res) => {
    try {
        const annotations = req.body;
        if (!annotations || !Array.isArray(annotations)) {
            return res.status(400).json({ error: 'Invalid payload.' });
        }
        await Annotation.insertMany(annotations);
        res.status(201).json({ message: 'Annotations saved successfully.' });
    } catch (error) {
        console.error('Save mappings error:', error);
        res.status(500).json({ error: 'Failed to save mappings.' });
    }
});

// POST /api/app_admin/fetch-create-table
router.post('/app_admin/fetch-create-table', async (req, res) => {
    try {
        const annotations = await Annotation.find({});
        const responseData = annotations.map(anno => ({
            _id: anno._id, 
            id: anno.field_id,
            annotation: {
                bbox: { x1: anno.bbox[0], y1: anno.bbox[1], x2: anno.bbox[2], y2: anno.bbox[3] },
                page: anno.page,
                field_id: anno.field_id,
                field_name: anno.field_name,
                field_header: anno.field_header,
                process: anno.process,
                form_id: anno.form_id,
            },
            field_name: anno.field_name,
            field_type: anno.field_type,
            field_header: anno.field_header,
            placeholder: `Enter ${anno.field_name}`,
            types: anno.field_type === 'DateField' ? 'date' : 'text',
        }));
        res.status(200).json(responseData);
    } catch (error) {
        console.error('Fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch annotations.' });
    }
});

// DELETE /api/annotations/:id
router.delete('/annotations/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await Annotation.findByIdAndDelete(id);
        if (!result) {
            return res.status(404).json({ message: 'Annotation not found.' });
        }
        res.status(200).json({ message: 'Annotation deleted successfully.' });
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ error: 'Failed to delete annotation.' });
    }
});

module.exports = router;
