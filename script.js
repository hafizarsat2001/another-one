// Multi-API Dashboard - Discovery Challenge
// Explore API authentication, integration patterns, and data orchestration!

// API Configuration - Study these endpoint patterns
const API_ENDPOINTS = {
    superhero: 'https://superheroapi.com/api',
    nasa: 'https://api.nasa.gov',
    giphy: 'https://api.giphy.com/v1/gifs',
    tmdb: 'https://api.themoviedb.org/3'
};

// Global state
let currentPanel = 'superhero';
let apiKeys = {
    superhero: 'f25aa5737f6a90a96ebe65c3f0dfa9d7',
    nasa: 'DEMO_KEY', // NASA provides a demo key
    giphy: '',
    tmdb: ''
};

// DOM Elements
const apiTabs = document.querySelectorAll('.api-tab');
const apiPanels = document.querySelectorAll('.api-panel');
const loadingOverlay = document.getElementById('loadingOverlay');
const loadingMessage = document.getElementById('loadingMessage');
const errorToast = document.getElementById('errorToast');
const errorMessage = document.getElementById('errorMessage');
const configStatus = document.getElementById('configStatus');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    setupTabNavigation();
    loadSavedKeys();
    updateConfigStatus();
    setTodaysDate();
});

// Tab Navigation
function setupTabNavigation() {
    apiTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const apiName = tab.dataset.api;
            switchToPanel(apiName);
        });
    });
}

function switchToPanel(panelName) {
    // Update tabs
    apiTabs.forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.api === panelName) {
            tab.classList.add('active');
        }
    });

    // Update panels
    apiPanels.forEach(panel => {
        panel.classList.remove('active');
        if (panel.id === `${panelName}-panel`) {
            panel.classList.add('active');
        }
    });

    currentPanel = panelName;
}

// API Key Management
function loadSavedKeys() {
    // Load API keys from localStorage
    const saved = localStorage.getItem('multiapi-keys');
    if (saved) {
        apiKeys = { ...apiKeys, ...JSON.parse(saved) };

        // Populate the input fields
        document.getElementById('superheroKey').value = apiKeys.superhero;
        document.getElementById('nasaKey').value = apiKeys.nasa;
        document.getElementById('giphyKey').value = apiKeys.giphy;
        document.getElementById('tmdbKey').value = apiKeys.tmdb;
    }
}

function saveKeys() {
    // Save current API keys to localStorage
    apiKeys.superhero = document.getElementById('superheroKey').value;
    apiKeys.nasa = document.getElementById('nasaKey').value || 'DEMO_KEY';
    apiKeys.giphy = document.getElementById('giphyKey').value;
    apiKeys.tmdb = document.getElementById('tmdbKey').value;

    localStorage.setItem('multiapi-keys', JSON.stringify(apiKeys));
    updateConfigStatus();
}

function updateConfigStatus() {
    const configured = Object.values(apiKeys).filter(key => key && key !== '').length;
    const total = Object.keys(apiKeys).length;

    configStatus.innerHTML = `
        <p>API Configuration: ${configured}/${total} APIs configured</p>
        <div style="background: #e2e8f0; border-radius: 4px; height: 8px; margin-top: 0.5rem;">
            <div style="background: #48bb78; height: 100%; width: ${(configured/total)*100}%; border-radius: 4px; transition: width 0.3s ease;"></div>
        </div>
    `;
}

// Utility Functions
function showLoading(message = 'Loading API data...') {
    loadingMessage.textContent = message;
    loadingOverlay.classList.remove('hidden');
}

function hideLoading() {
    loadingOverlay.classList.add('hidden');
}

function showError(message) {
    errorMessage.textContent = message;
    errorToast.classList.remove('hidden');
    setTimeout(() => hideErrorToast(), 5000);
}

function hideErrorToast() {
    errorToast.classList.add('hidden');
}

function setTodaysDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('nasaDate').value = today;
}

// DISCOVERY CHALLENGE 1: API Authentication Patterns
// Research Question: How do different APIs handle authentication?
// Goal: Implement API key-based authentication and validation

async function testSuperheroAPI() {
    const key = document.getElementById('superheroKey').value.trim();
    if (!key) {
        showError('Please enter your Superhero API key first!');
        return;
    }

    try {
        showLoading('Testing Superhero API connection...');
        
        // Test the API by searching for a known hero (Batman)
        const response = await fetch(`${API_ENDPOINTS.superhero}/${key}/search/batman`);
        const data = await response.json();
        
        if (data.response === 'success') {
            // Update the test button to show success
            const testBtn = document.getElementById('testSuperheroBtn');
            testBtn.textContent = 'Connected!';
            testBtn.classList.add('connected');
            
            // Save the key if it works
            apiKeys.superhero = key;
            saveKeys();
            
            showError('Superhero API connected successfully!', 'success');
        } else {
            throw new Error(data.error || 'Failed to connect to Superhero API');
        }
    } catch (error) {
        console.error('Superhero API test failed:', error);
        showError(`Superhero API test failed: ${error.message || 'Invalid API key or network error'}`);
    } finally {
        hideLoading();
    }
}

async function searchSuperhero() {
    const query = document.getElementById('superheroSearch').value.trim();
    if (!query) {
        showError('Please enter a superhero name to search!');
        return;
    }

    try {
        showLoading(`Searching for ${query}...`);
        const key = apiKeys.superhero;
        
        if (!key) {
            throw new Error('Please set and test your API key first!');
        }

        const response = await fetch(`${API_ENDPOINTS.superhero}/${key}/search/${encodeURIComponent(query)}`);
        const data = await response.json();
        
        if (data.response === 'success') {
            // Display the first result (or handle multiple results)
            const hero = data.results[0];
            if (hero) {
                displaySuperhero(hero);
            } else {
                showError('No superhero found with that name. Try another search!');
            }
        } else {
            throw new Error(data.error || 'No results found');
        }
    } catch (error) {
        console.error('Search failed:', error);
        showError(`Search failed: ${error.message || 'Please try a different search term'}`);
    } finally {
        hideLoading();
    }
}

async function getRandomSuperhero() {
    try {
        showLoading('Finding a random superhero...');
        const key = apiKeys.superhero;
        
        if (!key) {
            throw new Error('Please set and test your API key first!');
        }

        // Generate a random ID between 1 and 731 (Superhero API's range)
        const randomId = Math.floor(Math.random() * 731) + 1;
        
        const response = await fetch(`${API_ENDPOINTS.superhero}/${key}/${randomId}`);
        const hero = await response.json();
        
        if (hero.response === 'success') {
            displaySuperhero(hero);
        } else {
            // If we get an error, try again (some IDs might be invalid)
            await getRandomSuperhero();
        }
    } catch (error) {
        console.error('Failed to get random superhero:', error);
        showError('Failed to fetch a random superhero. Please try again.');
    } finally {
        hideLoading();
    }
}

// DISCOVERY CHALLENGE 2: Query Parameter Authentication
// Research Question: How do different APIs structure their requests?
// Goal: Master query parameter-based authentication and data fetching

async function testNASAAPI() {
    const key = document.getElementById('nasaKey').value.trim() || 'DEMO_KEY';

    try {
        // QUERY PARAMETER EXPLORATION:
        // 1. What's the difference between path-based and query-based auth?
        // 2. How do you structure URLs with multiple parameters?
        // 3. What is the APOD (Astronomy Picture of the Day) endpoint?
        // CONCEPT: URL Structure and Query Parameters
        // LEARNING GOAL: Understanding different API authentication patterns
        // DEBUGGING TIP: Use browser DevTools Network tab to see the actual URLs
        // WATCH OUT: Special characters in URLs need proper encoding

        // RESEARCH INVESTIGATION:
        // - Compare NASA's ?api_key= pattern vs Superhero's /{key}/ pattern
        // - Learn about URL parameter encoding
        // - Discover how to handle demo vs real API keys
        // - Investigate rate limiting and quotas
        // HINT: Query parameters start with ? and are separated by &
        // Common mistake: Forgetting to encode special characters in URLs
        // Think about: Why might different APIs choose different auth methods?
        
        showLoading('Testing NASA API connection...');
        
        // Test the API with the Astronomy Picture of the Day endpoint
        const response = await fetch(`${API_ENDPOINTS.nasa}/planetary/apod?api_key=${key}&count=1`);
        const data = await response.json();
        
        // YOUR DISCOVERY:
        // - Build the APOD endpoint URL correctly
        // - Handle the response data structure
        // - Test both DEMO_KEY and real keys
        // CONCEPT: API Rate Limiting
        // DEBUGGING TIP: Check response headers for rate limit information
        // WATCH OUT: DEMO_KEY has lower rate limits than personal keys
        
        if (response.ok) {
            const testBtn = document.getElementById('testNASABtn');
            testBtn.textContent = 'Connected!';
            testBtn.classList.add('connected');
            
            // Save the key if it works
            apiKeys.nasa = key === 'DEMO_KEY' ? '' : key;
            saveKeys();
            
            showError('NASA API connected successfully!', 'success');
        } else {
            throw new Error(data.msg || 'Failed to connect to NASA API');
        }
    } catch (error) {
        console.error('NASA API test failed:', error);
        showError(`NASA API test failed: ${error.message || 'Check your API key or try again later'}`);
    } finally {
        hideLoading();
    }
}

async function getNASAImage() {
    const dateInput = document.getElementById('nasaDate');
    const date = dateInput.value;
    const key = apiKeys.nasa || 'DEMO_KEY';

    if (!date) {
        showError('Please select a date!');
        return;
    }

    // PARAMETER BUILDING CHALLENGE:
    // 1. How do you combine multiple query parameters?
    // 2. What happens when you request data from the future?
    // 3. How do you handle different image vs video responses?

    // RESEARCH OBJECTIVES:
    // - Learn URL parameter chaining (&date=)
    // - Investigate date formatting requirements (YYYY-MM-DD)
    // - Discover how NASA handles historical data
    // - Explore media_type differences (image vs video)

    try {
        showLoading(`Fetching space image for ${date}...`);
        
        // Build the URL with the date parameter
        const url = new URL(`${API_ENDPOINTS.nasa}/planetary/apod`);
        url.searchParams.append('api_key', key);
        url.searchParams.append('date', date);
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (response.ok) {
            displayNASAImage(data);
        } else {
            throw new Error(data.msg || 'Failed to fetch image for the selected date');
        }
    } catch (error) {
        console.error('Failed to fetch NASA image:', error);
        showError(`Failed to fetch image: ${error.message || 'Please try a different date'}`);
    } finally {
        hideLoading();
    }
}

async function getTodaysNASAImage() {
    const key = apiKeys.nasa || 'DEMO_KEY';
    
    try {
        showLoading('Fetching today\'s space image...');
        
        // Get today's image (no date parameter needed)
        const response = await fetch(`${API_ENDPOINTS.nasa}/planetary/apod?api_key=${key}`);
        const data = await response.json();
        
        if (response.ok) {
            // Update the date picker to today's date
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('nasaDate').value = today;
            
            displayNASAImage(data);
        } else {
            throw new Error(data.msg || 'Failed to fetch today\'s image');
        }
    } catch (error) {
        console.error('Failed to fetch today\'s image:', error);
        showError(`Failed to fetch today's image: ${error.message || 'Please try again later'}`);
    } finally {
        hideLoading();
    }
}

async function getMarsPhotos() {
    const key = apiKeys.nasa || 'DEMO_KEY';
    
    try {
        showLoading('Fetching Mars rover photos...');
        
        // Get a random sol (Martian day) between 0-2000 for variety
        const randomSol = Math.floor(Math.random() * 2000);
        
        const response = await fetch(
            `${API_ENDPOINTS.nasa}/mars-photos/api/v1/rovers/curiosity/photos?` +
            `sol=${randomSol}&api_key=${key}&page=1`
        );
        
        const data = await response.json();
        
        if (response.ok) {
            if (data.photos && data.photos.length > 0) {
                // Display the first 6 photos
                displayMarsPhotos(data.photos.slice(0, 6));
            } else {
                // If no photos for this sol, try again
                await getMarsPhotos();
            }
        } else {
            throw new Error(data.msg || 'Failed to fetch Mars photos');
        }
    } catch (error) {
        console.error('Failed to fetch Mars photos:', error);
        showError(`Failed to fetch Mars photos: ${error.message || 'Please try again'}`);
    } finally {
        hideLoading();
    }
}

// DISCOVERY CHALLENGE 3: Media API Integration
// Research Question: How do you handle media-rich API responses?
// Goal: Master media APIs and content filtering

async function testGiphyAPI() {
    const key = document.getElementById('giphyKey').value;
    if (!key) {
        showError('Please enter your GIPHY API key first!');
        return;
    }

    try {
        // MEDIA API EXPLORATION:
        // 1. How do media APIs differ from data APIs?
        // 2. What are query parameters like 'limit' used for?
        // 3. How do you handle large media file responses?
        // CONCEPT: Media Content APIs and Performance
        // LEARNING GOAL: Working with image/video APIs and optimization
        // DEBUGGING TIP: Check image URLs in browser to verify they work
        // WATCH OUT: Media files can be large - consider bandwidth and loading times

        // RESEARCH OBJECTIVES:
        // - Learn about content filtering and limits
        // - Investigate GIPHY's response data structure
        // - Discover different image quality options
        // - Explore rating/content filtering systems
        // HINT: GIPHY returns multiple image sizes - choose appropriate ones
        // Common mistake: Loading full-size GIFs when thumbnails would work
        // Think about: How does content filtering protect users and comply with policies?

        // YOUR DISCOVERY:
        // - Build the search endpoint with proper parameters
        // - Handle the GIPHY response format
        // - Implement content validation
        // CONCEPT: API Response Pagination and Limits
        // DEBUGGING TIP: Start with small limits to understand the data structure
        // UX PRINCIPLE: Limit results to prevent overwhelming users

        // YOUR CODE HERE:

        console.log('🎨 CHALLENGE: Master media API integration!');
        console.log('🗺 Research: Media APIs, content filtering, response handling');
        console.log('💡 TIP: Use limit parameter to control response size');
        showError('🎉 Media challenge awaits! Implement testGiphyAPI in script.js!');

    } catch (error) {
        console.error('GIPHY API test failed:', error);
        showError('GIPHY API test failed. Check your API key.');
    }
}

async function searchGIFs() {
    const query = document.getElementById('giphySearch').value.trim();
    const key = document.getElementById('giphyKey').value;

    if (!query) {
        showError('Please enter a search term for GIFs!');
        return;
    }

    if (!key) {
        showError('Please configure your GIPHY API key first!');
        return;
    }

    // TODO: Search for GIFs
    // Endpoint: `${API_ENDPOINTS.giphy}/search?api_key=${key}&q=${query}&limit=12&rating=g`

    console.log('TODO: Implement searchGIFs function');
    showError('searchGIFs function not implemented yet. Check script.js TODO 3!');
}

async function getTrendingGIFs() {
    // TODO: Get trending GIFs
    // Endpoint: `${API_ENDPOINTS.giphy}/trending?api_key=${key}&limit=12&rating=g`

    console.log('TODO: Implement getTrendingGIFs function');
    showError('getTrendingGIFs function not implemented yet. Check script.js TODO 3!');
}

async function getRandomGIF() {
    // TODO: Get a random GIF
    // Endpoint: `${API_ENDPOINTS.giphy}/random?api_key=${key}&rating=g`

    console.log('TODO: Implement getRandomGIF function');
    showError('getRandomGIF function not implemented yet. Check script.js TODO 3!');
}

// TODO 4: Complete TMDB (Movie) API Integration
async function testTMDBAPI() {
    const key = document.getElementById('tmdbKey').value;
    if (!key) {
        showError('Please enter your TMDB API key first!');
        return;
    }

    try {
        // TODO: Test TMDB API
        // Endpoint: `${API_ENDPOINTS.tmdb}/movie/popular?api_key=${key}&page=1`

        console.log('TODO: Implement testTMDBAPI function');
        showError('testTMDBAPI function not implemented yet. Check script.js TODO 4!');

    } catch (error) {
        console.error('TMDB API test failed:', error);
        showError('TMDB API test failed. Check your API key.');
    }
}

async function searchMovies() {
    const query = document.getElementById('tmdbSearch').value.trim();
    const key = document.getElementById('tmdbKey').value;

    if (!query) {
        showError('Please enter a movie title to search!');
        return;
    }

    if (!key) {
        showError('Please configure your TMDB API key first!');
        return;
    }

    // TODO: Search for movies
    // Endpoint: `${API_ENDPOINTS.tmdb}/search/movie?api_key=${key}&query=${query}`

    console.log('TODO: Implement searchMovies function');
    showError('searchMovies function not implemented yet. Check script.js TODO 4!');
}

async function getPopularMovies() {
    // TODO: Get popular movies
    // Endpoint: `${API_ENDPOINTS.tmdb}/movie/popular?api_key=${key}&page=1`

    console.log('TODO: Implement getPopularMovies function');
    showError('getPopularMovies function not implemented yet. Check script.js TODO 4!');
}

async function getNowPlaying() {
    // TODO: Get now playing movies
    // Endpoint: `${API_ENDPOINTS.tmdb}/movie/now_playing?api_key=${key}&page=1`

    console.log('TODO: Implement getNowPlaying function');
    showError('getNowPlaying function not implemented yet. Check script.js TODO 4!');
}

// TODO 5: Complete Multi-API Dashboard Features
async function createRandomDashboard() {
    showLoading('Creating awesome multi-API dashboard...');

    try {
        // TODO: Fetch data from multiple APIs simultaneously using Promise.all()
        // Combine superhero, NASA image, random GIF, and popular movie
        // Display them in a dashboard grid

        console.log('TODO: Implement createRandomDashboard function');
        hideLoading();
        showError('createRandomDashboard function not implemented yet. Check script.js TODO 5!');

    } catch (error) {
        console.error('Dashboard creation failed:', error);
        hideLoading();
        showError('Could not create dashboard. Check your API keys.');
    }
}

async function createThemedDashboard() {
    const theme = prompt('Enter a theme (e.g., space, action, comedy):');
    if (!theme) return;

    showLoading(`Creating ${theme}-themed dashboard...`);

    try {
        // TODO: Create themed content by searching APIs with the theme
        // Search superhero by theme, get NASA image, search themed GIFs, search themed movies

        console.log('TODO: Implement createThemedDashboard function');
        hideLoading();
        showError('createThemedDashboard function not implemented yet. Check script.js TODO 5!');

    } catch (error) {
        console.error('Themed dashboard creation failed:', error);
        hideLoading();
        showError('Could not create themed dashboard.');
    }
}

function clearDashboard() {
    document.getElementById('dashboardResults').innerHTML = `
        <div class="dashboard-placeholder">
            <h3>🎯 Multi-API Integration</h3>
            <p>This dashboard combines data from all APIs to create rich, integrated experiences!</p>
            <div class="features-grid">
                <div class="feature-card">
                    <h4>🔄 Data Fusion</h4>
                    <p>Combine superhero and movie data</p>
                </div>
                <div class="feature-card">
                    <h4>🎨 Rich Media</h4>
                    <p>Mix images, GIFs, and text</p>
                </div>
                <div class="feature-card">
                    <h4>⚡ Parallel Loading</h4>
                    <p>Fetch multiple APIs simultaneously</p>
                </div>
                <div class="feature-card">
                    <h4>🎪 Interactive</h4>
                    <p>Click to explore connections</p>
                </div>
            </div>
        </div>
    `;
}

// TODO 6: Helper Functions for Display
function displaySuperhero(hero) {
    const results = document.getElementById('superheroResults');

    // TODO: Create and display superhero card with image, stats, biography

    results.innerHTML = `
        <div class="superhero-card">
            <div class="card-header">
                <h3>${hero.name}</h3>
                <img src="${hero.image?.url || 'https://via.placeholder.com/200?text=No+Image'}" class="card-image" alt="${hero.name}">
            </div>
            <div class="card-content">
                <div>
                    <h4>Biography</h4>
                    <p><strong>Full Name:</strong> ${hero.biography?.['full-name'] || 'Unknown'}</p>
                    <p><strong>Publisher:</strong> ${hero.biography?.publisher || 'Unknown'}</p>
                    <p><strong>First Appearance:</strong> ${hero.biography?.['first-appearance'] || 'Unknown'}</p>
                </div>
                <div>
                    <h4>Power Stats</h4>
                    <div class="stat-grid">
                        <div class="stat-item">
                            <h4>Intelligence</h4>
                            <p>${hero.powerstats?.intelligence || '?'}</p>
                        </div>
                        <div class="stat-item">
                            <h4>Strength</h4>
                            <p>${hero.powerstats?.strength || '?'}</p>
                        </div>
                        <div class="stat-item">
                            <h4>Speed</h4>
                            <p>${hero.powerstats?.speed || '?'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function displayNASAImage(data) {
    const results = document.getElementById('nasaResults');

    results.innerHTML = `
        <div class="nasa-card">
            <div class="card-header">
                <h3>${data.title}</h3>
                <img src="${data.url}" class="card-image" alt="${data.title}">
            </div>
            <div class="card-content">
                <div>
                    <h4>Description</h4>
                    <p>${data.explanation}</p>
                </div>
                <div>
                    <h4>Details</h4>
                    <p><strong>Date:</strong> ${data.date}</p>
                    <p><strong>Media Type:</strong> ${data.media_type}</p>
                    ${data.copyright ? `<p><strong>Copyright:</strong> ${data.copyright}</p>` : ''}
                </div>
            </div>
        </div>
    `;
}

function displayGIFs(gifs) {
    const results = document.getElementById('giphyResults');

    const gifHTML = gifs.map(gif => `
        <div class="gif-item">
            <img src="${gif.images.fixed_height.url}" alt="${gif.title}">
        </div>
    `).join('');

    results.innerHTML = `
        <div>
            <h3>🎬 GIF Results</h3>
            <div class="gif-grid">
                ${gifHTML}
            </div>
        </div>
    `;
}

function displayMovies(movies) {
    const results = document.getElementById('tmdbResults');

    const movieHTML = movies.slice(0, 12).map(movie => `
        <div class="movie-item">
            <img src="https://image.tmdb.org/t/p/w300${movie.poster_path}" class="movie-poster" alt="${movie.title}">
            <div class="movie-info">
                <h4>${movie.title}</h4>
                <p>${movie.overview?.substring(0, 100)}...</p>
                <span class="movie-rating">⭐ ${movie.vote_average.toFixed(1)}</span>
            </div>
        </div>
    `).join('');

    results.innerHTML = `
        <div>
            <h3>🍿 Movie Results</h3>
            <div class="movie-grid">
                ${movieHTML}
            </div>
        </div>
    `;
}

// Event listeners for saving API keys
document.getElementById('superheroKey').addEventListener('change', saveKeys);
document.getElementById('nasaKey').addEventListener('change', saveKeys);
document.getElementById('giphyKey').addEventListener('change', saveKeys);

document.getElementById('tmdbKey').addEventListener('change', saveKeys);

// Add event listeners for NASA API
const nasaSearchForm = document.getElementById('nasaSearchForm');
if (nasaSearchForm) {
    nasaSearchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        getNASAImage();
    });
}

document.getElementById('todaysImageBtn')?.addEventListener('click', getTodaysNASAImage);
document.getElementById('marsPhotosBtn')?.addEventListener('click', getMarsPhotos);
document.getElementById('testNASABtn')?.addEventListener('click', testNASAAPI);

// Add event listener for the search form
document.getElementById('superheroSearchForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    searchSuperhero();
});

// Add event listener for the random button
document.getElementById('randomSuperheroBtn')?.addEventListener('click', getRandomSuperhero);

// Add event listener for the test button
document.getElementById('testSuperheroBtn')?.addEventListener('click', testSuperheroAPI);
document.getElementById('tmdbKey').addEventListener('change', saveKeys);

/*
STUDENT INSTRUCTIONS:

🚀 MULTI-API INTEGRATION CHALLENGE

This is the most advanced template in the series! You'll integrate 4 different APIs
with authentication, error handling, and create a combined dashboard.

PHASE 1: API SETUP (TODOs 1-4)
1. Get API keys from:
   - Superhero API: https://superheroapi.com/ (free)
   - NASA API: https://api.nasa.gov/ (free, instant)
   - GIPHY: https://developers.giphy.com/ (free)
   - TMDB: https://www.themoviedb.org/settings/api (free)

2. Complete each API integration:
   - TODO 1: Superhero API (search heroes, get random hero)
   - TODO 2: NASA API (space images, Mars photos)
   - TODO 3: GIPHY API (search GIFs, trending, random)
   - TODO 4: TMDB API (search movies, popular, now playing)

PHASE 2: MULTI-API DASHBOARD (TODO 5)
- Combine data from multiple APIs
- Use Promise.all() for parallel requests
- Create rich, interactive displays
- Handle mixed success/failure scenarios

KEY CONCEPTS TO MASTER:
✅ API authentication with keys
✅ Error handling and user feedback
✅ Multiple API coordination
✅ Data transformation and display
✅ Local storage for API keys
✅ Promise.all() for parallel requests

DEBUGGING TIPS:
- Use Network tab to inspect API requests
- Check API documentation for exact endpoints
- Test one API at a time before combining
- Handle CORS issues with proper error messages
- Use console.log() to debug API responses

SUCCESS CRITERIA:
- All 4 APIs work individually
- API keys are saved and loaded properly
- Dashboard combines multiple API data
- Error handling works gracefully
- Mobile responsive design works

This project teaches real-world API integration skills! 🎯
*/