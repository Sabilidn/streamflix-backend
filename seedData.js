const mongoose = require('mongoose');
const Content = require('./models/Content');
require('dotenv').config();

const sampleContent = [
  {
    title: "The Dark Knight",
    description: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
    type: "movie",
    genres: ["Action", "Crime", "Drama"],
    releaseYear: 2008,
    duration: "152 min",
    rating: "PG-13",
    posterUrl: "https://example.com/poster1.jpg",
    thumbnailUrl: "https://example.com/thumbnail1.jpg",
    videoUrl: "https://example.com/video1.mp4",
    trailerUrl: "https://example.com/trailer1.mp4",
    quality: ["HD", "4K"],
    languages: ["English"],
    imdbRating: 9.0,
    isFeatured: true,
    isTrending: true,
    viewCount: 1500000,
    cast: ["Christian Bale", "Heath Ledger", "Aaron Eckhart"],
    director: ["Christopher Nolan"],
    tags: ["superhero", "batman", "joker"]
  },
  {
    title: "Stranger Things",
    description: "When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces and one strange little girl.",
    type: "series",
    genres: ["Drama", "Fantasy", "Horror"],
    releaseYear: 2016,
    duration: "50 min",
    rating: "TV-14",
    posterUrl: "https://example.com/poster2.jpg",
    thumbnailUrl: "https://example.com/thumbnail2.jpg",
    videoUrl: "https://example.com/video2.mp4",
    trailerUrl: "https://example.com/trailer2.mp4",
    quality: ["HD", "4K"],
    languages: ["English"],
    imdbRating: 8.7,
    seasons: [
      {
        seasonNumber: 1,
        episodes: [
          {
            episodeNumber: 1,
            title: "Chapter One: The Vanishing of Will Byers",
            description: "On his way home from a friend's house, young Will sees something terrifying.",
            duration: "48 min",
            videoUrl: "https://example.com/s1e1.mp4",
            thumbnail: "https://example.com/s1e1.jpg"
          }
        ]
      }
    ],
    isFeatured: true,
    isTrending: true,
    viewCount: 2000000,
    cast: ["Millie Bobby Brown", "Finn Wolfhard", "Winona Ryder"],
    director: ["The Duffer Brothers"],
    tags: ["80s", "supernatural", "kids"]
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Content.deleteMany({});
    console.log('Cleared existing content');

    // Insert sample data
    await Content.insertMany(sampleContent);
    console.log('Sample data inserted successfully');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
