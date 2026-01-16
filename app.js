// Highlighted zip codes from CSV
const highlightedZipCodes = new Set([
    '03032', '03034', '03036', '03037', '03038', '03042', '03044', '03077',
    '03261', '03290', '03291', '03801', '03811', '03819', '03824', '03826',
    '03827', '03833', '03840', '03841', '03842', '03844', '03848',
    '03854', '03856', '03857', '03858', '03861', '03862', '03865', '03870',
    '03873', '03874', '03885', '03904', '03905', '03820', '03823', '03825',
    '03830', '03835', '03839', '03851', '03852', '03855', '03867', '03868',
    '03869', '03872', '03878', '03884', '03887', '03901', '03902', '03903',
    '03906', '03907', '03908', '03909', '04001', '04002', '04005', '04027',
    '04030', '04043', '04046', '04048', '04061', '04073', '04076', '04083',
    '04087', '04090', '04095', '04021', '04032', '04038', '04039', '04042',
    '04049', '04062', '04064', '04069', '04071', '04072', '04074', '04084',
    '04085', '04092', '04093', '04096', '04097', '04102', '04103', '04105',
    '04106', '04107', '04110', '04222', '04260'
]);

// State configuration
const stateConfig = {
    NH: { center: [43.2, -71.5], zoom: 8, file: 'zip-data-nh.js' },
    ME: { center: [43.8, -70.3], zoom: 8, file: 'zip-data-me.js' }
};

let currentState = 'NH';
let currentSort = 'zip';
let map;
let geoJsonLayer;
const zipLayers = {};
const zipDataIndex = [];

// Initialize map
function initMap() {
    const config = stateConfig[currentState];
    map = L.map('map').setView(config.center, config.zoom);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
}

// Style functions
function getStyle(feature) {
    const zipCode = feature.properties.zip;
    const isHighlighted = highlightedZipCodes.has(zipCode);

    return {
        fillColor: isHighlighted ? '#3498db' : '#ecf0f1',
        weight: 1,
        opacity: 1,
        color: '#7f8c8d',
        fillOpacity: isHighlighted ? 0.6 : 0.3
    };
}

function highlightFeature(e) {
    const layer = e.target;
    layer.setStyle({
        weight: 3,
        color: '#2c3e50',
        fillOpacity: 0.8
    });
    layer.bringToFront();
}

function resetHighlight(e) {
    const layer = e.target;
    const zipCode = layer.feature.properties.zip;
    const isHighlighted = highlightedZipCodes.has(zipCode);

    layer.setStyle({
        fillColor: isHighlighted ? '#3498db' : '#ecf0f1',
        weight: 1,
        opacity: 1,
        color: '#7f8c8d',
        fillOpacity: isHighlighted ? 0.6 : 0.3
    });
}

function onEachFeature(feature, layer) {
    const props = feature.properties;
    const zipCode = props.zip;
    const city = props.city || '';
    const state = props.state || '';
    const isHighlighted = highlightedZipCodes.has(zipCode);

    // Store for search
    zipLayers[zipCode] = layer;
    zipDataIndex.push({
        zip: zipCode,
        city: city,
        state: state,
        isHighlighted: isHighlighted,
        layer: layer
    });

    // Tooltip with zip and city
    const tooltipContent = city
        ? `<div class="tooltip-zip">${zipCode}</div><div class="tooltip-city">${city}</div>`
        : `<div class="tooltip-zip">${zipCode}</div>`;

    layer.bindTooltip(tooltipContent, {
        permanent: false,
        direction: 'center',
        className: 'leaflet-tooltip'
    });

    // Popup
    const popupContent = `
        <div class="info-popup">
            <h3>${zipCode}</h3>
            <p><strong>City/Town:</strong> ${city || 'N/A'}</p>
            <p><strong>State:</strong> ${state || 'N/A'}</p>
            ${isHighlighted ? '<span class="highlight-badge">In Territory</span>' : ''}
        </div>
    `;
    layer.bindPopup(popupContent);

    // Events
    layer.on({
        mouseover: highlightFeature,
        mouseout: resetHighlight
    });
}

// Load and display zip code data
function loadZipData() {
    // Clear existing data
    Object.keys(zipLayers).forEach(key => delete zipLayers[key]);
    zipDataIndex.length = 0;

    if (geoJsonLayer) {
        map.removeLayer(geoJsonLayer);
    }

    if (typeof zipCodeData === 'undefined') {
        console.error('Zip code data not loaded');
        document.getElementById('loading').innerHTML = '<div style="color: red;">Error loading zip code data</div>';
        return;
    }

    geoJsonLayer = L.geoJSON(zipCodeData, {
        style: getStyle,
        onEachFeature: onEachFeature
    }).addTo(map);

    // Update stats
    document.getElementById('total-zips').textContent = zipDataIndex.length;
    document.getElementById('highlighted-zips').textContent =
        zipDataIndex.filter(z => z.isHighlighted).length;

    // Populate highlighted zip list
    renderZipList();

    // Hide loading
    document.getElementById('loading').style.display = 'none';

    // Fit bounds to data
    map.fitBounds(geoJsonLayer.getBounds());
}

// Render zip list with current sort
function renderZipList() {
    const zipListContainer = document.getElementById('highlighted-zip-list');
    zipListContainer.innerHTML = '';

    let highlightedList = zipDataIndex.filter(z => z.isHighlighted);

    // Sort based on current setting
    if (currentSort === 'zip') {
        highlightedList.sort((a, b) => a.zip.localeCompare(b.zip));
    } else {
        highlightedList.sort((a, b) => {
            const cityA = a.city || '';
            const cityB = b.city || '';
            return cityA.localeCompare(cityB) || a.zip.localeCompare(b.zip);
        });
    }

    highlightedList.forEach(item => {
        const div = document.createElement('div');
        div.className = 'zip-item';
        div.innerHTML = `
            <span class="zip-code">${item.zip}</span>
            <span class="city-name">${item.city || 'Unknown'}</span>
        `;
        div.onclick = () => zoomToZip(item.zip);
        zipListContainer.appendChild(div);
    });
}

// Switch state
function switchState(newState) {
    if (newState === currentState) return;

    currentState = newState;

    // Update tab UI
    document.querySelectorAll('.state-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.state === newState);
    });

    // Show loading
    document.getElementById('loading').style.display = 'block';

    // Load new data file
    const script = document.getElementById('zip-data-script');
    const newScript = document.createElement('script');
    newScript.id = 'zip-data-script';
    newScript.src = stateConfig[newState].file;
    newScript.onload = () => {
        loadZipData();
    };

    script.parentNode.replaceChild(newScript, script);
}

// Search functionality
const searchInput = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');

searchInput.addEventListener('input', function() {
    const query = this.value.toLowerCase().trim();

    if (query.length < 2) {
        searchResults.style.display = 'none';
        return;
    }

    const matches = zipDataIndex.filter(item => {
        return item.zip.includes(query) ||
               (item.city && item.city.toLowerCase().includes(query));
    }).slice(0, 20);

    if (matches.length === 0) {
        searchResults.style.display = 'none';
        return;
    }

    searchResults.innerHTML = matches.map(item => `
        <div class="search-result-item ${item.isHighlighted ? 'highlighted' : ''}" data-zip="${item.zip}">
            <div class="zip">${item.zip}</div>
            <div class="location">${item.city ? `${item.city}, ${item.state}` : item.state}</div>
        </div>
    `).join('');

    searchResults.style.display = 'block';

    // Add click handlers
    searchResults.querySelectorAll('.search-result-item').forEach(item => {
        item.onclick = () => {
            const zip = item.dataset.zip;
            zoomToZip(zip);
            searchResults.style.display = 'none';
            searchInput.value = '';
        };
    });
});

// Close search results when clicking outside
document.addEventListener('click', function(e) {
    if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
        searchResults.style.display = 'none';
    }
});

// Zoom to specific zip code
function zoomToZip(zipCode) {
    const layer = zipLayers[zipCode];
    if (layer) {
        map.fitBounds(layer.getBounds(), { maxZoom: 12 });
        layer.openPopup();
    }
}

// Sort button handlers
document.querySelectorAll('.sort-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const sortType = this.dataset.sort;
        if (sortType === currentSort) return;

        currentSort = sortType;

        // Update button UI
        document.querySelectorAll('.sort-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.sort === sortType);
        });

        // Re-render list
        renderZipList();
    });
});

// State tab handlers
document.querySelectorAll('.state-tab').forEach(tab => {
    tab.addEventListener('click', function() {
        switchState(this.dataset.state);
    });
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initMap();
    loadZipData();
});
