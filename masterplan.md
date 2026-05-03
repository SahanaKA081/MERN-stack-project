# Heri Map - Masterplan

## App Overview and Objectives
**Heri Map** is an open, completely public web platform designed to map and showcase heritage sites, monuments, and historical temples across India. The primary objective is to provide an immersive, frictionless, and educational exploration experience. Users can search for any city or region in India and instantly discover the historical richness of that location through an interactive map interface.

## Target Audience
- **Casual Tourists & Travelers:** Planning trips or looking for nearby historical places to visit.
- **Students & Historians:** Seeking quick geographical context and details about Indian heritage.
- **General Public:** Anyone curious about India's history and architecture.

## Core Features and Functionality
- **Location-Based Discovery:** A search bar allowing users to enter a city (e.g., Bengaluru) and instantly view relevant sites.
- **Interactive Map Interface:** A full-screen, highly interactive map acting as the core UI, featuring custom markers for heritage sites.
- **Dynamic Site Information:** Clicking on a map pin reveals detailed information (e.g., historical significance, photos, architectural style) pulled dynamically from external sources.
- **No-Barrier Access:** A completely open platform requiring zero user registration, ensuring a frictionless user journey.

## High-Level Technical Stack Recommendations
- **Frontend (UI):** React.js 
  - *Recommendation:* Ideal for building a fast, single-page application (SPA).
- **Backend (API):** Node.js with Express.js
  - *Recommendation:* Perfect for handling lightweight API requests, fetching third-party data, and serving the frontend.
- **Database:** MongoDB
  - *Recommendation:* A NoSQL database is excellent for storing geospatial data (GeoJSON) and caching flexible JSON data returned from external APIs.
- **Mapping Service:** Mapbox GL JS or Google Maps Platform
  - *Recommendation:* Mapbox offers beautiful, customizable base maps that can be styled to fit a "heritage" or "historical" aesthetic.
- **Data Providers:** Google Places API, Wikipedia API, or OpenStreetMap (Overpass API)
  - *Recommendation:* To automatically populate the map with rich data without manual entry.

## Conceptual Data Model
Since the platform is open and pulls data externally, the database will primarily act as a **cache** to save API costs and improve load times. 
- **Location/Monument Entity:**
  - `LocationID` (Unique identifier)
  - `Name` (e.g., "Bangalore Palace")
  - `Coordinates` (Latitude, Longitude)
  - `Type` (Temple, Fort, Monument, etc.)
  - `Summary` (Short historical text)
  - `ImageURLs` (Array of photo links)
  - `LastUpdated` (Timestamp to know when to fetch fresh data from the third-party API)

## User Interface Design Principles
- **Map-First Experience:** The map should take up 80-100% of the screen viewport. 
- **Immersive & Minimalist:** Keep the UI clean. Use a floating search bar and floating filters rather than bulky sidebars.
- **Responsive:** Must work flawlessly on mobile devices, as many users will likely use it while traveling or on the go.
- **Fast Feedback:** Loading spinners or skeleton loaders when fetching place data to keep the app feeling snappy.

## Security Considerations
- **API Key Protection:** Mapbox and Google Places API keys must be securely hidden using environment variables on the backend to prevent unauthorized usage and billing spikes.
- **Rate Limiting:** Since the app is open to the public without login, implement IP-based rate limiting on your Node.js server to prevent bots or malicious users from spamming searches and draining your third-party API quotas.
- **Data Validation:** Sanitize user search inputs to prevent injection attacks.

## Development Phases
- **Phase 1: Foundation & Setup:** Initialize the MERN stack. Setup the React frontend and configure the Node/Express backend.
- **Phase 2: Map Integration:** Embed the interactive map (e.g., Mapbox) and implement the city search functionality. Ensure the map can pan and zoom to the searched location.
- **Phase 3: Data Plumbing:** Connect the backend to the third-party API (like Google Places) to fetch real heritage sites based on map coordinates. 
- **Phase 4: Caching Layer:** Implement MongoDB to cache the fetched API data.
- **Phase 5: UI Polish & Launch:** Design custom map pins, info-windows, and optimize for mobile devices before deploying (e.g., on Vercel or Render).

## Potential Challenges and Solutions
- **Challenge:** High costs from third-party APIs (like Google Places) if the app goes viral.
  - *Solution:* Heavily rely on MongoDB caching. If a user searches for Bengaluru today, save all those monuments in your database. When the next user searches Bengaluru tomorrow, serve it directly from MongoDB instead of calling Google again.
- **Challenge:** Map clutter (too many pins on the screen).
  - *Solution:* Implement marker clustering (grouping pins together when zoomed out and splitting them when zooming in).

## Future Expansion Possibilities
- **Curated Itineraries:** Allowing the community to suggest walking tours connecting various monuments.
- **Audio Guides:** Integrating text-to-speech or uploaded audio clips explaining the history of a site.
- **User Contributions:** Eventually adding an optional login to let historians or locals submit unmapped, hidden heritage sites.
