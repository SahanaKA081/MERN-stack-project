require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const axios = require('axios');
const Location = require('./models/Location');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/herimap';
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('Connected to MongoDB');
}).catch(err => {
  console.error('Failed to connect to MongoDB. Proceeding without database cache.', err.message);
});

// Search Route
app.get('/api/search', async (req, res) => {
  const { query } = req.query;
  if (!query) return res.status(400).json({ error: 'Query parameter is required' });

  try {
    // 1. Check Cache
    // In a production app, you might want a more sophisticated text search
    // But for this demo, we'll try to find matching items in MongoDB first
    if (mongoose.connection.readyState === 1) {
      const cached = await Location.find({ 
        $or: [
          { name: new RegExp(query, 'i') },
          { summary: new RegExp(query, 'i') }
        ]
      });
      // If we found a good amount of cached items, return them
      if (cached.length > 5) {
        return res.json({ data: cached, source: 'cache' });
      }
    }

    // 2. Fetch from Wikipedia
    // We search Wikipedia for the query + heritage keywords
    const searchString = `${query} heritage OR monument OR temple`;
    const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(searchString)}&gsrlimit=50&prop=coordinates|pageimages|extracts&pithumbsize=400&exintro=1&explaintext=1&format=json`;

    const response = await axios.get(wikiUrl, {
      headers: {
        'User-Agent': 'HeriMap/1.0 (contact@herimap.com)'
      }
    });
    const pages = response.data.query ? response.data.query.pages : {};

    const locations = [];
    
    // Parse the results
    for (const key in pages) {
      const page = pages[key];
      // Only include pages that have geographic coordinates
      if (page.coordinates && page.coordinates.length > 0) {
        const loc = {
          locationId: page.pageid.toString(),
          name: page.title,
          coordinates: {
            lat: page.coordinates[0].lat,
            lng: page.coordinates[0].lon
          },
          summary: page.extract ? page.extract.substring(0, 300) + '...' : '',
          imageUrl: page.thumbnail ? page.thumbnail.source : null,
          source: 'Wikipedia'
        };
        locations.push(loc);

        // Save to cache asynchronously if DB is connected
        if (mongoose.connection.readyState === 1) {
          Location.findOneAndUpdate(
            { locationId: loc.locationId },
            loc,
            { upsert: true, new: true }
          ).catch(e => console.error('Cache save error:', e.message));
        }
      }
    }

    res.json({ data: locations, source: 'wikipedia' });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Failed to fetch heritage sites' });
  }
});

// Basic health check route
app.get('/', (req, res) => {
  res.send('Heri Map API is running');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
