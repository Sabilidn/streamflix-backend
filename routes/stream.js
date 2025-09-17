const express = require('express');
const fs = require('fs');
const path = require('path');
const Content = require('../models/Content');
const auth = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /stream/{contentId}:
 *   get:
 *     summary: Stream video content
 *     tags: [Stream]
 *     parameters:
 *       - in: path
 *         name: contentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Content ID
 *       - in: header
 *         name: Range
 *         schema:
 *           type: string
 *         description: Bytes range for partial content
 *     responses:
 *       200:
 *         description: Video stream
 *         content:
 *           video/mp4:
 *             schema:
 *               type: string
 *               format: binary
 *       206:
 *         description: Partial content
 *         content:
 *           video/mp4:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Content not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:contentId', auth, async (req, res) => {
  try {
    const { contentId } = req.params;
    
    // Get content from database
    const content = await Content.findById(contentId);
    if (!content || !content.videoUrl) {
      return res.status(404).json({
        success: false,
        message: 'Content not found or video unavailable'
      });
    }

    // Check if user has access based on subscription
    if (content.quality && content.quality.includes('4K') && req.user.subscription === 'free') {
      return res.status(403).json({
        success: false,
        message: 'Premium subscription required for 4K content'
      });
    }

    // For demo purposes, we'll use a sample video file
    // In production, this would stream from cloud storage or CDN
    const videoPath = path.join(__dirname, '../sample-video.mp4');
    
    if (!fs.existsSync(videoPath)) {
      return res.status(404).json({
        success: false,
        message: 'Video file not found'
      });
    }

    const stat = fs.statSync(videoPath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      // Handle range requests for partial content
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = (end - start) + 1;
      const file = fs.createReadStream(videoPath, { start, end });
      const head = {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': 'video/mp4',
      };

      res.writeHead(206, head);
      file.pipe(res);
    } else {
      // Full content request
      const head = {
        'Content-Length': fileSize,
        'Content-Type': 'video/mp4',
      };

      res.writeHead(200, head);
      fs.createReadStream(videoPath).pipe(res);
    }

    // Update view count (async)
    Content.findByIdAndUpdate(contentId, { $inc: { viewCount: 1 } }).exec();

  } catch (error) {
    console.error('Stream error:', error);
    res.status(500).json({
      success: false,
      message: 'Error streaming video'
    });
  }
});

/**
 * @swagger
 * /stream/progress:
 *   post:
 *     summary: Update video progress
 *     tags: [Stream]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - contentId
 *               - currentTime
 *             properties:
 *               contentId:
 *                 type: string
 *                 description: Content ID
 *               currentTime:
 *                 type: number
 *                 description: Current playback time in seconds
 *     responses:
 *       200:
 *         description: Progress updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       400:
 *         description: Invalid request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/progress', auth, async (req, res) => {
  try {
    const { contentId, currentTime } = req.body;

    if (!contentId || currentTime === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Content ID and current time are required'
      });
    }

    // Verify content exists
    const content = await Content.findById(contentId);
    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    // Update user's continue watching
    const user = req.user;
    const existingIndex = user.continueWatching.findIndex(
      item => item.contentId === contentId
    );

    if (existingIndex !== -1) {
      user.continueWatching[existingIndex] = {
        contentId,
        currentTime,
        lastWatched: new Date()
      };
    } else {
      user.continueWatching.push({
        contentId,
        currentTime,
        lastWatched: new Date()
      });
    }

    await user.save();

    res.json({
      success: true,
      message: 'Progress updated successfully'
    });

  } catch (error) {
    console.error('Progress update error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating progress'
    });
  }
});

/**
 * @swagger
 * /stream/progress/{contentId}:
 *   get:
 *     summary: Get video progress
 *     tags: [Stream]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: contentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Content ID
 *     responses:
 *       200:
 *         description: Progress data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     currentTime:
 *                       type: number
 *                     lastWatched:
 *                       type: string
 *                       format: date-time
 *       404:
 *         description: No progress found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/progress/:contentId', auth, async (req, res) => {
  try {
    const { contentId } = req.params;
    const user = req.user;

    const progress = user.continueWatching.find(
      item => item.contentId === contentId
    );

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: 'No progress found for this content'
      });
    }

    res.json({
      success: true,
      data: {
        currentTime: progress.currentTime,
        lastWatched: progress.lastWatched
      }
    });

  } catch (error) {
    console.error('Progress retrieval error:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving progress'
    });
  }
});

module.exports = router;
