# NH & ME Territory Map

An interactive Progressive Web App (PWA) for viewing and searching zip codes in New Hampshire and Maine, with territory highlighting capabilities.

## Features

- **Interactive Map**: Leaflet-based map with official US Census ZCTA boundaries
- **Territory Highlighting**: Specified zip codes are highlighted in blue
- **Search**: Search by zip code, city, or town name
- **State Tabs**: Switch between New Hampshire and Maine views
- **Sorting**: Sort territory zip codes by zip or city name
- **Hover Info**: Shows zip code and city name on hover
- **Click Details**: Click any zip code for full details popup
- **PWA/Offline Support**: Works without internet after initial load
- **Mobile Responsive**: Optimized layout for phones and tablets

## Project Structure

```
TerritoryMap/
├── index.html          # Main HTML file with UI and styles
├── app.js              # Application logic (map, search, sorting)
├── manifest.json       # PWA manifest
├── sw.js               # Service worker for offline caching
├── zip-data-nh.js      # NH zip code GeoJSON boundaries (~1.2MB)
├── zip-data-me.js      # ME zip code GeoJSON boundaries (~2.2MB)
├── zip_codes.csv       # Source list of territory zip codes
├── generate-icons.html # Tool to generate better PWA icons
├── icons/              # PWA icons (72-512px)
│   ├── icon-72.png
│   ├── icon-96.png
│   ├── icon-128.png
│   ├── icon-144.png
│   ├── icon-152.png
│   ├── icon-192.png
│   ├── icon-384.png
│   ├── icon-512.png
│   └── icon.svg
└── README.md           # This file
```

## Technology Stack

- **Leaflet.js 1.9.4** - Interactive maps
- **OpenStreetMap** - Map tiles
- **US Census ZCTA Data** - Zip code boundaries
- **Service Worker** - Offline caching
- **Vanilla JavaScript** - No framework dependencies

## Running Locally

PWAs require HTTPS or localhost. Use one of these methods:

### Option 1: Python (if installed)
```bash
cd C:\NodeProjects\TerritoryMap
python -m http.server 8000
# Open http://localhost:8000
```

### Option 2: Node.js
```bash
npx serve C:\NodeProjects\TerritoryMap
# Open http://localhost:3000
```

### Option 3: VS Code Live Server
1. Install "Live Server" extension
2. Right-click `index.html` > "Open with Live Server"

## Installing on Mobile

1. Open the app URL in your mobile browser
2. Browse around the map to cache tiles for your area
3. **iOS**: Tap Share icon > "Add to Home Screen"
4. **Android**: Tap menu (⋮) > "Install app" or "Add to Home Screen"

## Configuration

### Modifying Territory Zip Codes

Territory zip codes are defined in two places:

1. **`zip_codes.csv`** - Source file (one zip per line)
2. **`app.js`** - The `highlightedZipCodes` Set at the top of the file

To update the territory:
1. Edit `zip_codes.csv` with new zip codes
2. Update the `highlightedZipCodes` Set in `app.js` to match

```javascript
// app.js - Line 2
const highlightedZipCodes = new Set([
    '03032', '03034', // ... add/remove zips here
]);
```

### Updating Service Worker Cache

After making changes, update the cache version in `sw.js`:

```javascript
// sw.js - Line 2
const CACHE_NAME = 'territory-map-v2'; // Increment version
```

## Data Sources

### Zip Code Boundaries
- Source: [OpenDataDE State Zip Code GeoJSON](https://github.com/OpenDataDE/State-zip-code-GeoJSON)
- Based on US Census Bureau ZCTA (Zip Code Tabulation Areas)
- Processed to include only southeastern NH and southern ME

### City/Town Names
- Manually compiled mapping of ~580 zip codes to city names
- Covers all NH (03XXX) and southern ME (039XX, 04XXX) zip codes

## File Details

### index.html
- Contains all CSS styles (no external stylesheet)
- PWA meta tags and manifest link
- Mobile responsive breakpoints at 768px
- Offline indicator element
- Service worker registration script

### app.js
Main application logic:
- `highlightedZipCodes` - Set of territory zip codes
- `stateConfig` - Map center/zoom for each state
- `initMap()` - Initialize Leaflet map
- `loadZipData()` - Load and render GeoJSON
- `renderZipList()` - Render sidebar zip list
- `switchState()` - Handle NH/ME tab switching
- `zoomToZip()` - Navigate to specific zip code

### sw.js
Service worker for offline support:
- Caches all static assets on install
- Caches map tiles as they're viewed
- Serves from cache, falls back to network
- Separate tile cache for OpenStreetMap

### manifest.json
PWA configuration:
- App name and description
- Theme colors (#2c3e50)
- Icon references
- Display mode: standalone

## Offline Behavior

1. **First Visit**: All app files are cached
2. **Map Tiles**: Cached as you browse (view your territory area while online)
3. **Subsequent Visits**: App loads from cache
4. **Offline Indicator**: Red banner shows when offline
5. **Full Functionality**: Search, sort, and navigation work offline

## Customization

### Changing Colors
Edit CSS variables in `index.html`:
- Territory highlight: `#3498db` (blue)
- Header/theme: `#2c3e50` (dark blue-gray)
- Regular zip fill: `#ecf0f1` (light gray)

### Adding More States
1. Download GeoJSON from OpenDataDE repository
2. Process to extract relevant zip codes
3. Add city name mappings
4. Create new data file (e.g., `zip-data-vt.js`)
5. Add state tab in HTML
6. Add state config in `app.js`

## Troubleshooting

### "ServiceWorker registration failed"
- Must be served over HTTPS or localhost
- Check browser console for specific error

### Map tiles not loading offline
- Browse the map while online first
- Tiles are cached as you view them
- Zoom into your territory area before going offline

### Zip code missing city name
- Add mapping in data regeneration script
- Or edit the zip-data-*.js files directly

### Maine tab not working
- Ensure `zip-data-me.js` uses `var` (not `const`)
- Check browser console for errors

## Regenerating Data Files

If you need to rebuild the zip code data:

1. Download source GeoJSON files:
```bash
curl -o nh_zips.json https://raw.githubusercontent.com/OpenDataDE/State-zip-code-GeoJSON/master/nh_new_hampshire_zip_codes_geo.min.json
curl -o me_zips.json https://raw.githubusercontent.com/OpenDataDE/State-zip-code-GeoJSON/master/me_maine_zip_codes_geo.min.json
```

2. Create processing script with:
   - Zip-to-city mapping
   - Bounding box filter
   - Coordinate simplification
   - Output as `var zipCodeData = {...};`

3. Run script to generate `zip-data-nh.js` and `zip-data-me.js`

## Browser Support

- Chrome/Edge: Full support including PWA install
- Firefox: Full support (PWA install on Android only)
- Safari: Full support (PWA via "Add to Home Screen")
- Mobile browsers: Optimized touch interactions

## License

Internal use. Map data from OpenStreetMap (ODbL) and US Census Bureau (public domain).
