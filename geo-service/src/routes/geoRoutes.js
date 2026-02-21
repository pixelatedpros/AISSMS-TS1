const express = require('express');
const router = express.Router();
const geoController = require('../controllers/geoController');
const exportController = require('../controllers/exportController');
const corridorController = require('../controllers/corridorController');

// POST /api/geo/analyze
router.post('/analyze', geoController.analyzeLocation);

// POST /api/geo/analyze-corridor
router.post('/analyze-corridor', corridorController.analyzeCorridor);

// POST /api/geo/calibrate
router.post('/calibrate', geoController.calibrateSystem);

// GET /api/geo/all
router.get('/all', geoController.getAllAnalyses);

// GET /api/geo/health
router.get('/health', geoController.getHealth);

// GET /api/geo/export/:id
router.get('/export/:id', exportController.exportGeoJSON);

// GET /api/geo/:id
router.get('/:id', geoController.getAnalysisById);

module.exports = router;
