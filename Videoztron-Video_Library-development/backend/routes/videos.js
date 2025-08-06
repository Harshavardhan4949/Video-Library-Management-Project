const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Video = require('../models/Video');
const auth = require('../middleware/auth');

// Configure multer for video and thumbnail upload
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 100000000 }, // 100MB limit
    fileFilter: function (req, file, cb) {
        if (file.fieldname === 'video') {
            const filetypes = /mp4|mov|avi|wmv/;
            const mimetype = filetypes.test(file.mimetype);
            const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

            if (mimetype && extname) {
                return cb(null, true);
            }
            cb(new Error('Error: Video files only!'));
        } else if (file.fieldname === 'thumbnail') {
            const filetypes = /jpeg|jpg|png|gif/;
            const mimetype = filetypes.test(file.mimetype);
            const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

            if (mimetype && extname) {
                return cb(null, true);
            }
            cb(new Error('Error: Image files only!'));
        }
    }
});

// Upload video with required thumbnail
router.post('/upload', auth, upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 }
]), async (req, res) => {
    try {
        const { title, description } = req.body;
        
        if (!req.files || !req.files.video) {
            return res.status(400).json({ message: 'No video file uploaded' });
        }

        if (!req.files.thumbnail) {
            return res.status(400).json({ message: 'Thumbnail is required' });
        }

        const videoFile = req.files.video[0];
        const thumbnailFile = req.files.thumbnail[0];

        const video = new Video({
            title,
            description,
            videoUrl: `/uploads/${videoFile.filename}`,
            thumbnailUrl: `/uploads/${thumbnailFile.filename}`
        });

        await video.save();
        res.status(201).json(video);
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get all videos
router.get('/', async (req, res) => {
    try {
        const videos = await Video.find().sort({ uploadDate: -1 });
        res.json(videos);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete video
router.delete('/:id', auth, async (req, res) => {
    try {
        const video = await Video.findById(req.params.id);
        
        if (!video) {
            return res.status(404).json({ message: 'Video not found' });
        }

        // Delete the video file
        const videoPath = path.join(__dirname, '..', video.videoUrl);
        if (fs.existsSync(videoPath)) {
            fs.unlinkSync(videoPath);
        }

        // Delete the thumbnail
        const thumbnailPath = path.join(__dirname, '..', video.thumbnailUrl);
        if (fs.existsSync(thumbnailPath)) {
            fs.unlinkSync(thumbnailPath);
        }
        
        await video.deleteOne();
        res.json({ message: 'Video deleted successfully' });
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Add this route to your videos.js
router.get('/check-video/:filename', (req, res) => {
    const { filename } = req.params;
    const videoPath = path.join(__dirname, '..', 'uploads', filename);
    
    if (!fs.existsSync(videoPath)) {
        return res.status(404).json({ error: 'Video file not found', path: videoPath });
    }
    
    return res.json({ 
        success: true, 
        message: 'Video file exists',
        path: videoPath,
        size: fs.statSync(videoPath).size
    });
});

// Get video by ID
router.get('/:id', async (req, res) => {
    try {
        const video = await Video.findById(req.params.id);
        if (!video) {
            return res.status(404).json({ message: 'Video not found' });
        }
        res.json(video);
    } catch (error) {
        console.error('Error fetching video:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Add this route to check video availability
router.get('/check/:videoUrl', (req, res) => {
    const videoPath = path.join(__dirname, '..', req.params.videoUrl);
    console.log('Checking video path:', videoPath);
    
    if (fs.existsSync(videoPath)) {
        const stats = fs.statSync(videoPath);
        res.json({
            exists: true,
            size: stats.size,
            path: videoPath
        });
    } else {
        res.json({
            exists: false,
            path: videoPath
        });
    }
});

module.exports = router; 