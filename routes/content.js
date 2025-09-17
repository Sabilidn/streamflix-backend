const express = require('express');
const Content = require('../models/Content');
const auth = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /content:
 *   get:
 *     summary: Get all content with filtering and pagination
 *     tags: [Content]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of items per page
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [movie, series]
 *         description: Filter by content type
 *       - in: query
 *         name: genre
 *         schema:
 *           type: string
 *         description: Filter by genre
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [title, releaseYear, viewCount, imdbRating]
 *         description: Field to sort by
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *         description: Sort order
 *     responses:
 *       200:
 *         description: List of content
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 count:
 *                   type: integer
 *                 pagination:
 *                   type: object
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Content'
 */
router.get('/', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build query
    let query = {};
    
    if (req.query.type) {
      query.type = req.query.type;
    }
    
    if (req.query.genre) {
      query.genres = { $in: [req.query.genre] };
    }

    // Build sort
    let sort = {};
    if (req.query.sortBy) {
      sort[req.query.sortBy] = req.query.sortOrder === 'desc' ? -1 : 1;
    } else {
      sort.createdAt = -1;
    }

    const content = await Content.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Content.countDocuments(query);

    res.json({
      success: true,
      count: content.length,
      pagination: {
        page,
        pages: Math.ceil(total / limit),
        total
      },
      data: content
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /content/{id}:
 *   get:
 *     summary: Get content by ID
 *     tags: [Content]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Content ID
 *     responses:
 *       200:
 *         description: Content details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Content'
 *       404:
 *         description: Content not found
 */
router.get('/:id', async (req, res, next) => {
  try {
    const content = await Content.findById(req.params.id);
    if (!content) {
      return res.status(404).json({ 
        success: false,
        message: 'Content not found' 
      });
    }

    // Increment view count
    content.viewCount += 1;
    await content.save();

    res.json({
      success: true,
      data: content
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /content/featured:
 *   get:
 *     summary: Get featured content
 *     tags: [Content]
 *     responses:
 *       200:
 *         description: List of featured content
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Content'
 */
router.get('/featured/featured', async (req, res, next) => {
  try {
    const featuredContent = await Content.find({ isFeatured: true })
      .sort({ viewCount: -1 })
      .limit(10);

    res.json({
      success: true,
      data: featuredContent
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /content/trending:
 *   get:
 *     summary: Get trending content
 *     tags: [Content]
 *     responses:
 *       200:
 *         description: List of trending content
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Content'
 */
router.get('/trending/trending', async (req, res, next) => {
  try {
    const trendingContent = await Content.find({ isTrending: true })
      .sort({ viewCount: -1 })
      .limit(10);

    res.json({
      success: true,
      data: trendingContent
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /content/search:
 *   get:
 *     summary: Search content
 *     tags: [Content]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Search query
 *     responses:
 *       200:
 *         description: Search results
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Content'
 */
router.get('/search/search', async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const results = await Content.find({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { genres: { $in: [new RegExp(q, 'i')] } },
        { cast: { $in: [new RegExp(q, 'i')] } }
      ]
    }).limit(20);

    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /content:
 *   post:
 *     summary: Create new content (admin only)
 *     tags: [Content]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Content'
 *     responses:
 *       201:
 *         description: Content created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Content'
 *       401:
 *         description: Not authorized
 */
router.post('/', auth, async (req, res, next) => {
  try {
    const newContent = new Content(req.body);
    const content = await newContent.save();
    
    res.status(201).json({
      success: true,
      data: content
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /content/{id}:
 *   put:
 *     summary: Update content (admin only)
 *     tags: [Content]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Content ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Content'
 *     responses:
 *       200:
 *         description: Content updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Content'
 *       404:
 *         description: Content not found
 */
router.put('/:id', auth, async (req, res, next) => {
  try {
    const content = await Content.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    res.json({
      success: true,
      data: content
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /content/{id}:
 *   delete:
 *     summary: Delete content (admin only)
 *     tags: [Content]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Content ID
 *     responses:
 *       200:
 *         description: Content deleted successfully
 *       404:
 *         description: Content not found
 */
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const content = await Content.findByIdAndDelete(req.params.id);

    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    res.json({
      success: true,
      message: 'Content deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
