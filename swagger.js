const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'StreamFlix API',
      version: '1.0.0',
      description: 'Complete API documentation for StreamFlix streaming service backend',
      contact: {
        name: 'StreamFlix Team',
        email: 'support@streamflix.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:5000/api',
        description: 'Development server'
      },
      {
        url: 'https://api.streamflix.com/api',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token authentication'
        }
      },
      schemas: {
        User: {
          type: 'object',
          required: ['username', 'email', 'password'],
          properties: {
            _id: {
              type: 'string',
              description: 'User ID',
              example: '507f1f77bcf86cd799439011'
            },
            username: {
              type: 'string',
              description: 'Username',
              example: 'john_doe',
              minLength: 3,
              maxLength: 30
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email address',
              example: 'john@example.com'
            },
            profilePicture: {
              type: 'string',
              description: 'Profile picture URL',
              example: 'https://example.com/profile.jpg'
            },
            subscription: {
              type: 'string',
              enum: ['free', 'premium', 'premium_plus'],
              description: 'Subscription tier',
              example: 'premium'
            },
            watchlist: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'List of content IDs in watchlist',
              example: ['507f1f77bcf86cd799439011', '507f1f77bcf86cd799439012']
            },
            continueWatching: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  contentId: { type: 'string' },
                  currentTime: { type: 'number' },
                  lastWatched: { type: 'string', format: 'date-time' }
                }
              },
              description: 'Continue watching progress'
            },
            preferences: {
              type: 'object',
              properties: {
                genres: {
                  type: 'array',
                  items: {
                    type: 'string'
                  },
                  example: ['action', 'comedy', 'drama']
                },
                languages: {
                  type: 'array',
                  items: {
                    type: 'string'
                  },
                  example: ['en', 'id', 'es']
                }
              }
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'User creation timestamp'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'User last update timestamp'
            }
          }
        },
        Content: {
          type: 'object',
          required: ['title', 'description', 'type', 'releaseYear', 'posterUrl', 'thumbnailUrl'],
          properties: {
            _id: {
              type: 'string',
              description: 'Content ID',
              example: '507f1f77bcf86cd799439011'
            },
            title: {
              type: 'string',
              description: 'Content title',
              example: 'The Dark Knight'
            },
            description: {
              type: 'string',
              description: 'Content description',
              example: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham...'
            },
            type: {
              type: 'string',
              enum: ['movie', 'series'],
              description: 'Content type',
              example: 'movie'
            },
            genres: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'Content genres',
              example: ['action', 'crime', 'drama']
            },
            releaseYear: {
              type: 'number',
              description: 'Release year',
              example: 2008
            },
            duration: {
              type: 'string',
              description: 'Duration',
              example: '2h 32m'
            },
            rating: {
              type: 'string',
              description: 'Content rating',
              example: 'PG-13'
            },
            posterUrl: {
              type: 'string',
              description: 'Poster image URL',
              example: 'https://example.com/poster.jpg'
            },
            thumbnailUrl: {
              type: 'string',
              description: 'Thumbnail image URL',
              example: 'https://example.com/thumbnail.jpg'
            },
            videoUrl: {
              type: 'string',
              description: 'Video URL',
              example: 'https://example.com/video.mp4'
            },
            trailerUrl: {
              type: 'string',
              description: 'Trailer URL',
              example: 'https://example.com/trailer.mp4'
            },
            quality: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'Available qualities',
              example: ['SD', 'HD', '4K']
            },
            languages: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'Available languages',
              example: ['en', 'id', 'es']
            },
            imdbRating: {
              type: 'number',
              description: 'IMDB rating',
              example: 9.0
            },
            isFeatured: {
              type: 'boolean',
              description: 'Is featured content',
              example: true
            },
            isTrending: {
              type: 'boolean',
              description: 'Is trending content',
              example: true
            },
            viewCount: {
              type: 'number',
              description: 'View count',
              example: 1000
            },
            cast: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'Cast members',
              example: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart']
            },
            director: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'Directors',
              example: ['Christopher Nolan']
            },
            tags: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'Content tags',
              example: ['superhero', 'batman', 'dc']
            },
            seasons: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  seasonNumber: { type: 'number' },
                  episodes: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        episodeNumber: { type: 'number' },
                        title: { type: 'string' },
                        description: { type: 'string' },
                        duration: { type: 'string' },
                        videoUrl: { type: 'string' },
                        thumbnail: { type: 'string' }
                      }
                    }
                  }
                }
              },
              description: 'Seasons (for series content)'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Content creation timestamp'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Content last update timestamp'
            }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            token: {
              type: 'string',
              description: 'JWT access token'
            },
            user: {
              $ref: '#/components/schemas/User'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              description: 'Error message',
              example: 'Resource not found'
            },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  msg: { type: 'string' },
                  param: { type: 'string' },
                  location: { type: 'string' }
                }
              },
              description: 'Validation errors'
            }
          }
        },
        Pagination: {
          type: 'object',
          properties: {
            page: {
              type: 'number',
              description: 'Current page number'
            },
            pages: {
              type: 'number',
              description: 'Total number of pages'
            },
            total: {
              type: 'number',
              description: 'Total number of items'
            }
          }
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'Access token is missing or invalid',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                message: 'Token is not valid'
              }
            }
          }
        },
        NotFoundError: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                message: 'Content not found'
              }
            }
          }
        },
        ValidationError: {
          description: 'Validation error',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                message: 'Validation failed',
                errors: [
                  {
                    msg: 'Username must be at least 3 characters',
                    param: 'username',
                    location: 'body'
                  }
                ]
              }
            }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: ['./routes/*.js', './models/*.js']
};

const specs = swaggerJsdoc(options);

module.exports = { specs, swaggerUi };
