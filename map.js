
// =====================================
// HELLO TAXI - MAP & LIVE LOCATION
// =====================================

let map;
let currentMarker;
let selectedMarker;
let currentPosition = null;
let pickupMarker = null;
let dropMarker = null;
let routeLine = null;

const defaultLocation = [18.5204, 73.8567];

let searchResults = {
    pickup: [],
    drop: []
};

let searchTimers = {};


// 1. INITIALIZE MAP

document.addEventListener("DOMContentLoaded", function () {

    const mapElement = document.getElementById("map");

    if (!mapElement || typeof L === "undefined") {
        console.error("Map or Leaflet not found!");
        return;
    }

    // IMPORTANT: Global map variable
    map = L.map("map").setView(defaultLocation, 13);

 L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
        attribution: "Tiles © Esri",
        maxZoom: 19
    }
).addTo(map);

    setTimeout(() => map.invalidateSize(), 500);

    window.helloTaxiMap = map;

    // Setup search
    setupLocationSearch("pickup");
    setupLocationSearch("drop");

    // Map click
    map.on("click", handleMapClick);

});


// 2. MAP CLICK

function handleMapClick(event) {

    const lat = event.latlng.lat;
    const lng = event.latlng.lng;

    const mode = "pickup";

    const coordinates =
        `${lat.toFixed(5)}, ${lng.toFixed(5)}`;

    if (selectedMarker) {
        map.removeLayer(selectedMarker);
    }

    selectedMarker = L.marker([lat, lng]).addTo(map);

    document.getElementById(mode).value = coordinates;

    if (typeof updateFarePreview === "function") {
        updateFarePreview();
    }

    document.getElementById("location-message").innerText =
        mode.toUpperCase() + " location selected!";

}


// 3. LOCATION SEARCH

function setupLocationSearch(type) {

    const input = document.getElementById(type);

    if (!input) return;

    const listId = type + "-suggestions";

    let datalist = document.getElementById(listId);

    if (!datalist) {
        datalist = document.createElement("datalist");
        datalist.id = listId;
        document.body.appendChild(datalist);
    }

    input.setAttribute("list", listId);

    input.addEventListener("input", function () {

        clearTimeout(searchTimers[type]);

        const query = input.value.trim();

        if (query.length < 3) {
            datalist.innerHTML = "";
            return;
        }

        searchTimers[type] = setTimeout(() => {
            searchLocation(query, type, datalist);
        }, 700);

    });

    input.addEventListener("change", function () {

        const place = searchResults[type].find(
            item => item.display_name === input.value
        );

        if (place) {
            selectLocation(place, type);
        }

    });

}


// 4. SEARCH USING OPENSTREETMAP

async function searchLocation(query, type, datalist) {

    const message = document.getElementById("location-message");

    if (message) {
        message.innerText = "Searching location...";
    }

    try {

        const url =
            "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=in&q="
            + encodeURIComponent(query);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Search request failed");
        }

        const results = await response.json();

        searchResults[type] = results;

        datalist.innerHTML = "";

        results.forEach(place => {

            const option = document.createElement("option");

            option.value = place.display_name;

            datalist.appendChild(option);

        });

        if (message) {
            message.innerText = results.length
                ? "Select a location from suggestions."
                : "Location not found.";
        }

    } catch (error) {

        console.error("Search error:", error);

        if (message) {
            message.innerText = "Location search failed!";
        }

    }

}


// 5. SELECT LOCATION

function selectLocation(place, type) {

    const lat = parseFloat(place.lat);
    const lng = parseFloat(place.lon);

    // Convert selected location to coordinates
    const input = document.getElementById(type);

    if (input) {
        input.value =
            `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    }

    if (selectedMarker) {
        map.removeLayer(selectedMarker);
    }

    selectedMarker = L.marker([lat, lng]).addTo(map);

    map.setView([lat, lng], 16);

    if (typeof updateFarePreview === "function") {
        updateFarePreview();
    }

    const message = document.getElementById("location-message");

    if (message) {
        message.innerText =
            type.toUpperCase() + " location selected successfully!";
    }

}


// 6. CURRENT LOCATION

function getCurrentLocation() {

    const message = document.getElementById("location-message");

    if (!navigator.geolocation) {
        message.innerText = "Location not supported!";
        return;
    }

    if (!map) {
        message.innerText = "Map is not ready. Refresh page!";
        return;
    }

    message.innerText = "Detecting your location...";

    navigator.geolocation.getCurrentPosition(

        function (position) {

            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            currentPosition = [lat, lng];

            map.setView(currentPosition, 16);

            if (currentMarker) {
                map.removeLayer(currentMarker);
            }

            currentMarker = L.marker(currentPosition)
                .addTo(map)
                .bindPopup("Your Current Location")
                .openPopup();

            document.getElementById("pickup").value =
                `${lat.toFixed(5)}, ${lng.toFixed(5)}`;

            updateFarePreview();

            message.innerText = "Pickup Location Detected Successfully!";
        },

        function (error) {

            if (error.code === 1) {
                message.innerText = "Please Allow Location Permission!";
            } 
            else if (error.code === 2) {
                message.innerText = "Location Unavailable!";
            } 
            else if (error.code === 3) {
                message.innerText = "Location Timeout! Try Again.";
            } 
            else {
                message.innerText = "Unable to Detect Location!";
            }

        },

        {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 300000
        }
    );
}

// =====================================
// HELLO TAXI - PICKUP TO DROP ROUTE
// =====================================

async function showRoute() {

    const pickupValue = document.getElementById("pickup").value;
    const dropValue = document.getElementById("drop").value;

    const pickup = getCoordinates(pickupValue);
    const drop = getCoordinates(dropValue);

    if (!pickup || !drop) {
        return;
    }

    const url =
        `https://router.project-osrm.org/route/v1/driving/` +
        `${pickup.lng},${pickup.lat};${drop.lng},${drop.lat}` +
        `?overview=full&geometries=geojson`;

    try {

        const response = await fetch(url);
        const data = await response.json();

        if (data.code !== "Ok" || !data.routes.length) {
            document.getElementById("location-message").innerText =
                "Route not found!";
            return;
        }

        const route = data.routes[0];

        // Remove old route
        if (routeLine) {
            map.removeLayer(routeLine);
        }

        // Draw new route
        const routeCoordinates = route.geometry.coordinates.map(point => [
            point[1],
            point[0]
        ]);

        routeLine = L.polyline(routeCoordinates, {
            color: "#168CFF",
            weight: 6,
            opacity: 0.9
        }).addTo(map);

        // Fit map to route
        map.fitBounds(routeLine.getBounds(), {
            padding: [40, 40]
        });

        // Show road distance
        const distance = (route.distance / 1000).toFixed(2);
        const duration = Math.ceil(route.duration / 60);

        document.getElementById("distance").innerText =
            distance + " KM";

        document.getElementById("location-message").innerText =
            "Route Found Successfully!";

    } catch (error) {

        console.error("Route Error:", error);

        document.getElementById("location-message").innerText =
            "Unable to load route. Try again.";

    }
}