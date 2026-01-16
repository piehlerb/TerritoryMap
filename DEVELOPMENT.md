# Development Guide

This document covers how to modify and extend the Territory Map application.

## Quick Reference

| Task | File(s) to Edit |
|------|-----------------|
| Add/remove territory zips | `app.js` (highlightedZipCodes Set) |
| Change colors/styling | `index.html` (CSS section) |
| Modify map behavior | `app.js` |
| Update caching | `sw.js` |
| Change PWA settings | `manifest.json` |
| Update icons | `icons/` folder |

## Adding or Removing Territory Zip Codes

### Step 1: Update app.js

Open `app.js` and find the `highlightedZipCodes` Set near the top:

```javascript
const highlightedZipCodes = new Set([
    '03032', '03034', '03036', // ...
]);
```

Add or remove zip codes as needed. Keep them as strings (with quotes).

### Step 2: Clear Service Worker Cache

Users will need to get the updated file. Either:
- Increment cache version in `sw.js` (line 2)
- Or have users clear site data in browser settings

## Changing the Map Appearance

### Territory Highlight Color

In `app.js`, find the `getStyle` function:

```javascript
function getStyle(feature) {
    return {
        fillColor: isHighlighted ? '#3498db' : '#ecf0f1', // Change colors here
        fillOpacity: isHighlighted ? 0.6 : 0.3,           // Adjust opacity
        weight: 1,                                         // Border thickness
        color: '#7f8c8d',                                  // Border color
    };
}
```

### Header/Theme Color

In `index.html`, search for `#2c3e50` and replace with your color:
- Header background
- Tooltip background
- Active button states
- Also update `manifest.json` theme_color

## Modifying the Sidebar

### Adding New Sections

In `index.html`, find the sidebar div and add sections:

```html
<div id="sidebar">
    <div id="sidebar-header">...</div>
    <div id="legend">...</div>
    <div id="stats">...</div>
    <!-- Add new section here -->
    <div id="my-new-section">
        <h3>New Section</h3>
        <p>Content here</p>
    </div>
    <div id="zip-list-container">...</div>
</div>
```

### Changing Sort Options

In `app.js`, modify the `renderZipList` function to add new sort modes:

```javascript
function renderZipList() {
    if (currentSort === 'zip') {
        highlightedList.sort((a, b) => a.zip.localeCompare(b.zip));
    } else if (currentSort === 'city') {
        highlightedList.sort((a, b) => a.city.localeCompare(b.city));
    } else if (currentSort === 'myNewSort') {
        // Add custom sort logic
    }
}
```

Add corresponding button in HTML:
```html
<button class="sort-btn" data-sort="myNewSort">My Sort</button>
```

## Adding City Names for Missing Zip Codes

If a zip code shows "Unknown" for city name:

1. Find the zip code's city name (USPS lookup or Google)
2. Edit the appropriate data file (`zip-data-nh.js` or `zip-data-me.js`)
3. Search for the zip code and update the `city` property:

```javascript
{"zip":"03XXX","city":"City Name","state":"NH"}
```

Note: The data files are minified (one long line). Use a text editor with good search/replace.

## Service Worker Updates

### Forcing Users to Get Updates

When you deploy changes, increment the cache version:

```javascript
// sw.js line 2
const CACHE_NAME = 'territory-map-v2'; // was v1
```

The service worker will:
1. Install new version alongside old
2. Activate on next page load
3. Delete old cache

### Adding Files to Cache

Add new files to the `STATIC_ASSETS` array in `sw.js`:

```javascript
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/app.js',
    '/my-new-file.js', // Add here
    // ...
];
```

### Debugging Service Worker

In Chrome DevTools:
1. Application tab > Service Workers
2. Check "Update on reload" during development
3. Click "Unregister" to remove and start fresh

## Mobile Responsiveness

Breakpoint is set at 768px in `index.html`:

```css
@media (max-width: 768px) {
    /* Mobile styles here */
}
```

Key mobile changes:
- Sidebar moves to top (column layout)
- Reduced padding and font sizes
- Map takes remaining viewport height

## Testing Offline Mode

### Chrome DevTools
1. Open DevTools > Network tab
2. Check "Offline" checkbox
3. Reload page

### Real Device Testing
1. Load the app while online
2. Browse around the map to cache tiles
3. Enable airplane mode
4. App should work fully

## Generating Better Icons

1. Open `generate-icons.html` in a browser
2. Icons are auto-generated on the canvas
3. Right-click each "Download" link > Save As
4. Save to `icons/` folder, replacing existing files

Or use any icon generator:
- [PWA Asset Generator](https://github.com/nickytonline/pwa-asset-generator)
- [RealFaviconGenerator](https://realfavicongenerator.net/)
- [PWA Builder](https://www.pwabuilder.com/)

## Deployment

### Static Hosting (Recommended)
Upload all files to any static host:
- GitHub Pages
- Netlify
- Vercel
- AWS S3 + CloudFront
- Any web server

### Requirements
- HTTPS (required for PWA/Service Worker)
- Correct MIME types for .js files
- No server-side processing needed

### File Size Considerations
Total size is ~3.5MB due to GeoJSON boundary data:
- `zip-data-nh.js`: ~1.2MB
- `zip-data-me.js`: ~2.2MB

These are loaded on-demand (only active state), and cached after first load.

## Common Issues

### "var zipCodeData" Error
If you see "Identifier already declared" when switching tabs:
- Ensure data files use `var` not `const`
- The script dynamically replaces itself, needs redeclarable variable

### Map Not Fitting Bounds
The map auto-fits to data bounds. If it's not centering correctly:
```javascript
// In loadZipData(), adjust the fitBounds call:
map.fitBounds(geoJsonLayer.getBounds(), {
    padding: [20, 20],  // Add padding
    maxZoom: 10         // Limit max zoom
});
```

### Search Not Finding Results
Search checks both zip and city fields:
```javascript
const matches = zipDataIndex.filter(item => {
    return item.zip.includes(query) ||
           (item.city && item.city.toLowerCase().includes(query));
});
```

If a zip has no city name, it won't match city searches.

## Architecture Decisions

### Why Vanilla JS?
- No build step required
- Smaller bundle size
- Easier to understand and modify
- PWA caching is straightforward

### Why Separate State Files?
- Faster initial load (only load active state)
- Easier caching (each state cached independently)
- Mobile-friendly (less memory usage)

### Why var Instead of const?
- Script element is replaced when switching states
- `const` can't be redeclared in same scope
- `var` allows the new script to overwrite the variable

## Contact

For questions about this codebase, refer to this documentation or the inline code comments.
