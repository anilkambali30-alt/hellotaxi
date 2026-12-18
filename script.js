
// =====================================
// HELLO TAXI - COMPLETE JAVASCRIPT
// BOOKING + FARE + LOGIN + SIGNUP
// =====================================


// =====================================
// 1. TAXI RATES
// =====================================

const taxiRates = {
    Bike:   { base: 20, rate: 8,  minimum: 40 },
    Auto:   { base: 30, rate: 10, minimum: 50 },
    WagonR: { base: 40, rate: 12, minimum: 60 },
    Swift:  { base: 40, rate: 14, minimum: 70 },
    Dzire:  { base: 40, rate: 14, minimum: 70 },
    Ertiga: { base: 60, rate: 17, minimum: 100 },
    Innova: { base: 80, rate: 20, minimum: 120 }
};


// =====================================
// 2. GET COORDINATES
// =====================================

function getCoordinates(value) {

    if (!value) return null;

    const match = value.match(
        /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/
    );

    if (!match) return null;

    const lat = Number(match[1]);
    const lng = Number(match[2]);

    if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        Math.abs(lat) > 90 ||
        Math.abs(lng) > 180
    ) {
        return null;
    }

    return { lat, lng };
}


// =====================================
// 3. DISTANCE CALCULATION
// =====================================

function calculateDistance(point1, point2) {

    const earthRadius = 6371;

    const toRadians = degree => degree * Math.PI / 180;

    const dLat = toRadians(point2.lat - point1.lat);
    const dLng = toRadians(point2.lng - point1.lng);

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRadians(point1.lat)) *
        Math.cos(toRadians(point2.lat)) *
        Math.sin(dLng / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return earthRadius * c;
}


// =====================================
// 4. UPDATE FARE
// =====================================

function updateFarePreview() {

    const pickupInput = document.getElementById("pickup");
    const dropInput = document.getElementById("drop");
    const taxiInput = document.getElementById("taxi");

    if (!pickupInput || !dropInput || !taxiInput) {
        return null;
    }

    const pickup = getCoordinates(pickupInput.value);
    const drop = getCoordinates(dropInput.value);
    const taxi = taxiInput.value;

    const rate = taxiRates[taxi];

    if (!pickup || !drop || !rate) {

        document.getElementById("distance").innerText =
            "Select Pickup & Drop";

        document.getElementById("base-fare").innerText = "₹0";
        document.getElementById("per-km").innerText = "₹0";
        document.getElementById("total-fare").innerText = "₹0";

        return null;
    }

    if (
        pickup.lat === drop.lat &&
        pickup.lng === drop.lng
    ) {
        document.getElementById("distance").innerText = "0 KM";
        document.getElementById("total-fare").innerText = "₹0";
        return null;
    }

    // Straight-line distance, not road distance.
    const distance = calculateDistance(pickup, drop);

    const fare = Math.max(
        rate.minimum,
        Math.ceil(rate.base + distance * rate.rate)
    );

    document.getElementById("distance").innerText =
        distance.toFixed(2) + " KM (Approx.)";

    document.getElementById("base-fare").innerText =
        "₹" + rate.base;

    document.getElementById("per-km").innerText =
        "₹" + rate.rate;

    document.getElementById("total-fare").innerText =
        "₹" + fare;

    return {
        distance: Number(distance.toFixed(2)),
        fare: fare,
        taxi: taxi
    };
}


// =====================================
// 5. CONFIRM BOOKING
// =====================================

function bookRide() {

    const session = getSession();

    if (!session || session.role !== "Customer") {
        showLogin();
        return;
    }

    const pickup = document.getElementById("pickup").value.trim();
    const drop = document.getElementById("drop").value.trim();
    const taxi = document.getElementById("taxi").value;

    const message = document.getElementById("booking-message");

    if (!pickup || !drop) {
        message.style.color = "red";
        message.innerText = "Please select Pickup and Drop locations!";
        return;
    }

    if (!getCoordinates(pickup) || !getCoordinates(drop)) {
        message.style.color = "red";
        message.innerText =
            "Please select a location from the map search suggestions!";
        return;
    }

    if (pickup === drop) {
        message.style.color = "red";
        message.innerText = "Pickup and Drop cannot be the same!";
        return;
    }

    const fareDetails = updateFarePreview();

    if (!fareDetails) {
        message.style.color = "red";
        message.innerText = "Unable to calculate fare. Select locations again.";
        return;
    }

    const ride = {
        id: Date.now(),
        customerId: session.id,
        customerName: session.name,
        pickup: pickup,
        drop: drop,
        taxi: taxi,
        distance: fareDetails.distance,
        fare: fareDetails.fare,
        status: "Pending",
        date: new Date().toLocaleString()
    };

    try {

        const rides = JSON.parse(
            localStorage.getItem("helloTaxiRides") || "[]"
        );

        rides.push(ride);

        localStorage.setItem(
            "helloTaxiRides",
            JSON.stringify(rides)
        );

        message.style.color = "green";
        message.innerText =
            "Booking Successful! Booking ID: " + ride.id +
            " | Fare: ₹" + ride.fare;

        console.log("New Ride:", ride);

    } catch (error) {

        console.error("Booking save error:", error);

        message.style.color = "red";
        message.innerText = "Booking could not be saved in this browser.";
    }
}


// =====================================
// 6. CUSTOMER SESSION
// =====================================

function getSession() {

    try {
        return JSON.parse(
            localStorage.getItem("helloTaxiSession")
        );
    } catch (error) {
        return null;
    }
}


// =====================================
// 7. SHOW LOGIN FORM
// =====================================

function showLoginForm() {

    const loginForm = document.getElementById("login-form");
    const signupForm = document.getElementById("signup-form");
    const message = document.getElementById("auth-message");

    if (loginForm) loginForm.style.display = "block";
    if (signupForm) signupForm.style.display = "none";
    if (message) message.innerText = "";
}


// =====================================
// 8. SHOW SIGNUP FORM
// =====================================

function showSignup() {

    const loginForm = document.getElementById("login-form");
    const signupForm = document.getElementById("signup-form");
    const message = document.getElementById("auth-message");

    if (loginForm) loginForm.style.display = "none";
    if (signupForm) signupForm.style.display = "block";
    if (message) message.innerText = "";
}


// =====================================
// 9. OPEN LOGIN SCREEN
// =====================================

function showLogin() {

    const session = getSession();

    if (session && session.role === "Customer") {
        window.location.href = "customer.html";
        return;
    }

    const authScreen = document.getElementById("auth-screen");

    if (authScreen) {
        authScreen.style.display = "flex";
        showLoginForm();
    }
}


// =====================================
// 10. CUSTOMER SIGNUP
// =====================================

function signupUser() {

    const name = document.getElementById("signup-name").value.trim();
    const mobile = document.getElementById("signup-mobile").value.trim();
    const email = document.getElementById("signup-email").value.trim().toLowerCase();
    const password = document.getElementById("signup-password").value;

    const message = document.getElementById("auth-message");

    if (!name || !mobile || !email || !password) {
        message.innerText = "Please fill all details!";
        return;
    }

    if (!/^[0-9]{10}$/.test(mobile)) {
        message.innerText = "Enter valid 10 digit mobile number!";
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        message.innerText = "Enter valid email address!";
        return;
    }

    if (password.length < 6) {
        message.innerText = "Password must contain at least 6 characters!";
        return;
    }

    try {

        const users = JSON.parse(
            localStorage.getItem("helloTaxiUsers") || "[]"
        );

        const existingUser = users.find(
            user => user.email === email
        );

        if (existingUser) {
            message.innerText = "Account already exists. Please Login.";
            return;
        }

        const newUser = {
            id: Date.now(),
            name: name,
            mobile: mobile,
            email: email,
            password: password,
            role: "Customer"
        };

        users.push(newUser);

        localStorage.setItem(
            "helloTaxiUsers",
            JSON.stringify(users)
        );

        startUserSession(newUser);

    } catch (error) {

        console.error(error);
        message.innerText = "Account could not be created!";
    }
}


// =====================================
// 11. CUSTOMER LOGIN
// =====================================

function loginUser() {

    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;

    const message = document.getElementById("auth-message");

    if (!email || !password) {
        message.innerText = "Enter Email and Password!";
        return;
    }

    try {

        const users = JSON.parse(
            localStorage.getItem("helloTaxiUsers") || "[]"
        );

        const user = users.find(
            item =>
                item.email === email &&
                item.password === password &&
                item.role === "Customer"
        );

        if (!user) {
            message.innerText = "Invalid Email or Password!";
            return;
        }

        startUserSession(user);

    } catch (error) {

        console.error(error);
        message.innerText = "Login failed. Please try again.";
    }
}


// =====================================
// 12. START USER SESSION
// =====================================

function startUserSession(user) {

    const session = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
    };

    localStorage.setItem(
        "helloTaxiSession",
        JSON.stringify(session)
    );

    const profile = {
        name: user.name,
        mobile: user.mobile,
        email: user.email,
        address: ""
    };

    // Save profile for existing customer dashboard code.
    localStorage.setItem(
        "helloTaxiProfile",
        JSON.stringify(profile)
    );

    localStorage.setItem(
        "helloTaxiProfile_" + user.id,
        JSON.stringify(profile)
    );

    window.location.href = "customer.html";
}


// =====================================
// 13. CUSTOMER LOGOUT
// =====================================

function customerLogout() {

    localStorage.removeItem("helloTaxiSession");

    alert("You have logged out successfully!");

    window.location.href = "index.html";
}


// =====================================
// 14. DASHBOARD NAVIGATION
// =====================================

function openDashboard(role) {

    const session = getSession();

    if (role === "Customer") {

        if (!session || session.role !== "Customer") {
            showLogin();
            return;
        }

        window.location.href = "customer.html";
    }

    else if (role === "Driver") {
        window.location.href = "driver.html";
    }

    else if (role === "Admin") {
        window.location.href = "admin.html";
    }
}


// =====================================
// 15. SHOW BOOKINGS
// =====================================

function showBookings() {

    const rides = JSON.parse(
        localStorage.getItem("helloTaxiRides") || "[]"
    );

    console.table(rides);

    return rides;
}


// =====================================
// 16. VEHICLE SELECTION
// =====================================

function chooseVehicle(vehicle, card) {

    const taxiInput = document.getElementById("taxi");

    if (!taxiInput) return;

    taxiInput.value = vehicle;

    document.querySelectorAll(".vehicle-card").forEach(item => {
        item.classList.remove("active");
    });

    if (card) {
        card.classList.add("active");
    }

    updateFarePreview();
}


// =====================================
// 17. WEBSITE STARTUP
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    const session = getSession();

    const authScreen = document.getElementById("auth-screen");

    // First visit: Show Login / Signup.
    // Returning customer: Hide Login Screen.

    if (authScreen) {

        if (session && session.role === "Customer") {
            authScreen.style.display = "none";
        } else {
            authScreen.style.display = "flex";
            showLoginForm();
        }
    }

    // Protect customer dashboard from logged-out visitors.
    if (window.location.pathname.endsWith("customer.html")) {

        if (!session || session.role !== "Customer") {
            window.location.href = "index.html";
            return;
        }
    }

    // Booking and fare events.
    const pickup = document.getElementById("pickup");
    const drop = document.getElementById("drop");
    const taxi = document.getElementById("taxi");

    if (pickup) {
        pickup.addEventListener("input", updateFarePreview);
    }

    if (drop) {
        drop.addEventListener("input", updateFarePreview);
    }

    if (taxi) {
        taxi.addEventListener("change", updateFarePreview);
    }

    console.log("HELLO TAXI System Ready!");
});

// =============================================
// HELLO TAXI - DRIVER REGISTRATION & DASHBOARD
// Add this code at the END of script.js
// =============================================


// 1. DRIVER ACCOUNT STORAGE

function getDriverSession() {
    try {
        return JSON.parse(localStorage.getItem("helloTaxiDriverSession"));
    } catch (error) {
        return null;
    }
}

function getDrivers() {
    try {
        return JSON.parse(localStorage.getItem("helloTaxiDrivers") || "[]");
    } catch (error) {
        return [];
    }
}

function getAllRides() {
    try {
        return JSON.parse(localStorage.getItem("helloTaxiRides") || "[]");
    } catch (error) {
        return [];
    }
}

function saveAllRides(rides) {
    localStorage.setItem("helloTaxiRides", JSON.stringify(rides));
}

function driverSafeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// 2. SHOW DRIVER LOGIN

function showDriverLogin() {
    document.getElementById("driver-login-form").style.display = "block";
    document.getElementById("driver-signup-form").style.display = "none";
    document.getElementById("driver-auth-message").innerText = "";
}


// 3. SHOW DRIVER REGISTRATION

function showDriverSignup() {
    document.getElementById("driver-login-form").style.display = "none";
    document.getElementById("driver-signup-form").style.display = "block";
    document.getElementById("driver-auth-message").innerText = "";
}


// 4. DRIVER REGISTRATION

function driverSignup() {

    const name = document.getElementById("driver-signup-name").value.trim();
    const mobile = document.getElementById("driver-signup-mobile").value.trim();
    const email = document.getElementById("driver-signup-email").value.trim().toLowerCase();
    const password = document.getElementById("driver-signup-password").value;
    const vehicle = document.getElementById("driver-vehicle-type").value;
    const vehicleNumber = document.getElementById("driver-vehicle-number").value.trim().toUpperCase();

    const message = document.getElementById("driver-auth-message");

    if (!name || !mobile || !email || !password || !vehicle || !vehicleNumber) {
        message.innerText = "Please fill all registration details.";
        return;
    }

    if (!/^[0-9]{10}$/.test(mobile)) {
        message.innerText = "Enter a valid 10-digit mobile number.";
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        message.innerText = "Enter a valid email address.";
        return;
    }

    if (password.length < 6) {
        message.innerText = "Password must be at least 6 characters.";
        return;
    }

    const drivers = getDrivers();

    if (drivers.some(driver => driver.email === email)) {
        message.innerText = "This email is already registered.";
        return;
    }

    if (drivers.some(driver => driver.vehicleNumber === vehicleNumber)) {
        message.innerText = "This vehicle number is already registered.";
        return;
    }

    const newDriver = {
        id: Date.now(),
        name,
        mobile,
        email,
        password,
        vehicle,
        vehicleNumber,
        online: false,
        createdAt: new Date().toLocaleString()
    };

    drivers.push(newDriver);

    localStorage.setItem("helloTaxiDrivers", JSON.stringify(drivers));

    startDriverSession(newDriver);
}


// 5. DRIVER LOGIN

function driverLogin() {

    const email = document.getElementById("driver-login-email").value.trim().toLowerCase();
    const password = document.getElementById("driver-login-password").value;
    const message = document.getElementById("driver-auth-message");

    if (!email || !password) {
        message.innerText = "Enter your email and password.";
        return;
    }

    const drivers = getDrivers();

    const driver = drivers.find(item =>
        item.email === email && item.password === password
    );

    if (!driver) {
        message.innerText = "Invalid driver email or password.";
        return;
    }

    startDriverSession(driver);
}


// 6. START DRIVER SESSION

function startDriverSession(driver) {

    const session = {
        id: driver.id,
        name: driver.name,
        email: driver.email,
        role: "Driver"
    };

    localStorage.setItem(
        "helloTaxiDriverSession",
        JSON.stringify(session)
    );

    showDriverDashboard();
}


// 7. DRIVER LOGOUT

function driverLogout() {

    const session = getDriverSession();

    if (session) {
        const drivers = getDrivers();
        const updatedDrivers = drivers.map(driver =>
            String(driver.id) === String(session.id)
                ? { ...driver, online: false }
                : driver
        );

        localStorage.setItem("helloTaxiDrivers", JSON.stringify(updatedDrivers));
    }

    localStorage.removeItem("helloTaxiDriverSession");
    window.location.reload();
}


// 8. SHOW DASHBOARD

function showDriverDashboard() {

    const auth = document.getElementById("driver-auth-screen");
    const dashboard = document.getElementById("driver-dashboard-screen");

    if (auth) auth.style.display = "none";
    if (dashboard) dashboard.style.display = "block";

    loadDriverProfile();
    renderDriverDashboard();
}


// 9. LOAD DRIVER PROFILE

function loadDriverProfile() {

    const session = getDriverSession();
    if (!session) return;

    const driver = getDrivers().find(
        item => String(item.id) === String(session.id)
    );

    if (!driver) return;

    document.getElementById("driver-name").innerText = driver.name;
    document.getElementById("driver-mobile").innerText = driver.mobile;
    document.getElementById("driver-vehicle-info").innerText =
        driver.vehicle + " • " + driver.vehicleNumber;

    updateDriverOnlineButton(driver.online);
}


// 10. ONLINE / OFFLINE

function toggleDriverStatus() {

    const session = getDriverSession();
    if (!session) return;

    const drivers = getDrivers();

    const updatedDrivers = drivers.map(driver => {
        if (String(driver.id) === String(session.id)) {
            return { ...driver, online: !driver.online };
        }
        return driver;
    });

    localStorage.setItem("helloTaxiDrivers", JSON.stringify(updatedDrivers));

    const currentDriver = updatedDrivers.find(
        driver => String(driver.id) === String(session.id)
    );

    updateDriverOnlineButton(currentDriver.online);
    renderDriverDashboard();
}

function updateDriverOnlineButton(isOnline) {

    const button = document.getElementById("driver-online-btn");
    const status = document.getElementById("driver-status-text");

    if (!button || !status) return;

    if (isOnline) {
        button.innerText = "Go Offline";
        button.classList.add("is-online");
        status.innerText = "Online";
        status.style.color = "#28d17c";
    } else {
        button.innerText = "Go Online";
        button.classList.remove("is-online");
        status.innerText = "Offline";
        status.style.color = "#ff5252";
    }
}


// 11. ACCEPT RIDE

function acceptDriverRide(rideId) {

    const session = getDriverSession();
    if (!session) return;

    const drivers = getDrivers();
    const driver = drivers.find(
        item => String(item.id) === String(session.id)
    );

    if (!driver || !driver.online) {
        alert("Please Go Online before accepting a ride.");
        return;
    }

    const rides = getAllRides();
    const ride = rides.find(item => String(item.id) === String(rideId));

    if (!ride || ride.status !== "Pending") {
        alert("This ride is no longer available.");
        renderDriverDashboard();
        return;
    }

    ride.status = "Accepted";
    ride.driverId = driver.id;
    ride.driverName = driver.name;
    ride.driverVehicle = driver.vehicle;
    ride.driverVehicleNumber = driver.vehicleNumber;

    saveAllRides(rides);
    renderDriverDashboard();
}


// 12. REJECT RIDE

function rejectDriverRide(rideId) {

    const session = getDriverSession();
    if (!session) return;

    const rides = getAllRides();
    const ride = rides.find(item => String(item.id) === String(rideId));

    if (!ride || ride.status !== "Pending") {
        renderDriverDashboard();
        return;
    }

    ride.rejectedBy = Array.isArray(ride.rejectedBy)
        ? ride.rejectedBy
        : [];

    if (!ride.rejectedBy.some(id => String(id) === String(session.id))) {
        ride.rejectedBy.push(session.id);
    }

    saveAllRides(rides);
    renderDriverDashboard();
}


// 13. COMPLETE RIDE

function completeDriverRide(rideId) {

    const session = getDriverSession();
    if (!session) return;

    const rides = getAllRides();

    const ride = rides.find(item =>
        String(item.id) === String(rideId) &&
        String(item.driverId) === String(session.id) &&
        item.status === "Accepted"
    );

    if (!ride) {
        alert("Active ride not found.");
        return;
    }

    ride.status = "Completed";
    ride.completedAt = new Date().toLocaleString();

    saveAllRides(rides);
    renderDriverDashboard();
}


// 14. RENDER DRIVER DASHBOARD

function renderDriverDashboard() {

    const session = getDriverSession();
    if (!session) return;

    const rides = getAllRides();

    const newRides = rides.filter(ride =>
        ride.status === "Pending" &&
        !(ride.rejectedBy || []).some(id => String(id) === String(session.id))
    );

    const activeRides = rides.filter(ride =>
        String(ride.driverId) === String(session.id) &&
        ride.status === "Accepted"
    );

    const completedRides = rides.filter(ride =>
        String(ride.driverId) === String(session.id) &&
        ride.status === "Completed"
    );

    const earnings = completedRides.reduce(
        (total, ride) => total + Number(ride.fare || 0),
        0
    );

    document.getElementById("new-ride-count").innerText = newRides.length;
    document.getElementById("active-ride-count").innerText = activeRides.length;
    document.getElementById("completed-ride-count").innerText = completedRides.length;
    document.getElementById("driver-earnings").innerText = "₹" + earnings;

    renderDriverRideList("driver-new-rides", newRides, "new");
    renderDriverRideList("driver-active-rides", activeRides, "active");
    renderDriverRideList("driver-completed-rides", completedRides, "completed");
}


// 15. RENDER RIDE CARDS

function renderDriverRideList(containerId, rides, type) {

    const container = document.getElementById(containerId);
    if (!container) return;

    if (rides.length === 0) {
        container.innerHTML = type === "new"
            ? "<p>No new ride requests available.</p>"
            : type === "active"
                ? "<p>No active rides.</p>"
                : "<p>No completed rides yet.</p>";
        return;
    }

    container.innerHTML = rides.slice().reverse().map(ride => {

        let actions = "";

        if (type === "new") {
            actions = `
                <div class="driver-ride-actions">
                    <button class="accept-ride-btn"
                        onclick="acceptDriverRide('${driverSafeText(ride.id)}')">
                        Accept
                    </button>

                    <button class="reject-ride-btn"
                        onclick="rejectDriverRide('${driverSafeText(ride.id)}')">
                        Reject
                    </button>
                </div>
            `;
        }

        if (type === "active") {
            actions = `
                <button class="complete-ride-btn"
                    onclick="completeDriverRide('${driverSafeText(ride.id)}')">
                    Complete Ride
                </button>
            `;
        }

        return `
            <article class="driver-ride-card">
                <div class="driver-ride-top">
                    <strong>${driverSafeText(ride.taxi)} Ride</strong>
                    <span>${driverSafeText(ride.status)}</span>
                </div>

                <p><b>Booking ID:</b> ${driverSafeText(ride.id)}</p>
                <p><b>Pickup:</b> ${driverSafeText(ride.pickup)}</p>
                <p><b>Drop:</b> ${driverSafeText(ride.drop)}</p>
                <p><b>Distance:</b> ${driverSafeText(ride.distance)} KM</p>
                <p><b>Fare:</b> ₹${driverSafeText(ride.fare)}</p>
                <p><b>Booking Date:</b> ${driverSafeText(ride.date)}</p>

                ${actions}
            </article>
        `;
    }).join("");
}


// 16. DRIVER PAGE STARTUP

document.addEventListener("DOMContentLoaded", function () {

    if (!window.location.pathname.endsWith("driver.html")) return;

    const session = getDriverSession();

    if (session) {
        const driver = getDrivers().find(
            item => String(item.id) === String(session.id)
        );

        if (driver) {
            showDriverDashboard();
            return;
        }

        localStorage.removeItem("helloTaxiDriverSession");
    }

    const auth = document.getElementById("driver-auth-screen");
    const dashboard = document.getElementById("driver-dashboard-screen");

    if (auth) auth.style.display = "flex";
    if (dashboard) dashboard.style.display = "none";

    showDriverLogin();
});

// =====================================================
// HELLO TAXI - NOTIFICATION SYSTEM
// CUSTOMER + DRIVER NOTIFICATIONS
// =====================================================

const HELLO_TAXI_NOTIFICATION_KEY = "helloTaxiNotifications";

// 1. GET NOTIFICATIONS

function getHelloTaxiNotifications() {
    try {
        const data = JSON.parse(
            localStorage.getItem(HELLO_TAXI_NOTIFICATION_KEY) || "[]"
        );

        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}


// 2. SAVE NOTIFICATIONS

function saveHelloTaxiNotifications(notifications) {
    localStorage.setItem(
        HELLO_TAXI_NOTIFICATION_KEY,
        JSON.stringify(notifications.slice(-300))
    );
}


// 3. ADD NOTIFICATION

function addHelloTaxiNotification(userId, role, title, message, rideId) {

    if (userId === undefined || userId === null) return;

    const notifications = getHelloTaxiNotifications();

    notifications.push({
        id: Date.now() + Math.random(),
        userId: String(userId),
        role: role,
        title: title,
        message: message,
        rideId: rideId || null,
        date: new Date().toLocaleString(),
        read: false
    });

    saveHelloTaxiNotifications(notifications);
}


// 4. GET CURRENT USER

function getNotificationUser() {

    const driver = getDriverSession();

    if (driver && driver.role === "Driver") {
        return {
            id: driver.id,
            role: "Driver"
        };
    }

    const customer = getSession();

    if (customer && customer.role === "Customer") {
        return {
            id: customer.id,
            role: "Customer"
        };
    }

    return null;
}


// 5. GET MY NOTIFICATIONS

function getMyNotifications() {

    const user = getNotificationUser();

    if (!user) return [];

    return getHelloTaxiNotifications()
        .filter(item =>
            item.userId === String(user.id) &&
            item.role === user.role
        )
        .reverse();
}


// 6. MARK NOTIFICATION AS READ

function markNotificationRead(id) {

    const user = getNotificationUser();

    if (!user) return;

    const notifications = getHelloTaxiNotifications();

    const updated = notifications.map(item => {

        if (
            String(item.id) === String(id) &&
            item.userId === String(user.id) &&
            item.role === user.role
        ) {
            item.read = true;
        }

        return item;
    });

    saveHelloTaxiNotifications(updated);

    renderNotifications();
}


// 7. MARK ALL AS READ

function markAllNotificationsRead() {

    const user = getNotificationUser();

    if (!user) return;

    const notifications = getHelloTaxiNotifications();

    const updated = notifications.map(item => {

        if (
            item.userId === String(user.id) &&
            item.role === user.role
        ) {
            item.read = true;
        }

        return item;
    });

    saveHelloTaxiNotifications(updated);

    renderNotifications();
}


// 8. NOTIFICATION DESIGN

function addNotificationStyles() {

    if (document.getElementById("taxi-notification-css")) return;

    const style = document.createElement("style");

    style.id = "taxi-notification-css";

    style.textContent = `

    #taxi-notification-widget {
        position: fixed;
        right: 22px;
        bottom: 22px;
        z-index: 99999;
        font-family: Arial, sans-serif;
    }

    #taxi-notification-bell {
        width: 58px;
        height: 58px;
        border: none;
        border-radius: 50%;
        background: #ffc400;
        color: #080d17;
        font-size: 24px;
        cursor: pointer;
        position: relative;
        box-shadow: 0 5px 20px #0006;
    }

    #taxi-notification-count {
        position: absolute;
        top: -4px;
        right: -4px;
        background: #ff3333;
        color: white;
        min-width: 20px;
        height: 20px;
        padding: 0 4px;
        border-radius: 20px;
        font-size: 11px;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    #taxi-notification-panel {
        display: none;
        position: absolute;
        right: 0;
        bottom: 70px;
        width: min(350px, calc(100vw - 32px));
        max-height: 430px;
        background: #101a28;
        color: white;
        border: 1px solid #ffc400;
        border-radius: 15px;
        overflow: hidden;
        box-shadow: 0 10px 35px #0008;
    }

    #taxi-notification-panel.open {
        display: block;
    }

    .taxi-notification-header {
        padding: 15px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid #ffffff20;
    }

    .taxi-notification-header strong {
        color: #ffc400;
    }

    #taxi-mark-all {
        background: none;
        border: none;
        color: #ffc400;
        cursor: pointer;
    }

    #taxi-notification-list {
        max-height: 350px;
        overflow-y: auto;
    }

    .taxi-notification-item {
        padding: 13px;
        border-bottom: 1px solid #ffffff15;
        cursor: pointer;
    }

    .taxi-notification-item.unread {
        background: #ffc40015;
        border-left: 3px solid #ffc400;
    }

    .taxi-notification-item strong {
        display: block;
        color: #ffc400;
        margin-bottom: 5px;
    }

    .taxi-notification-item p {
        font-size: 13px;
        color: #ddd;
        margin: 0 0 7px;
    }

    .taxi-notification-item small {
        color: #999;
    }

    .taxi-no-notifications {
        text-align: center;
        padding: 25px;
        color: #aaa;
    }

    `;

    document.head.appendChild(style);
}


// 9. CREATE NOTIFICATION BUTTON

function setupNotifications() {

    const user = getNotificationUser();

    if (!user) return;

    addNotificationStyles();

    if (document.getElementById("taxi-notification-widget")) return;

    const widget = document.createElement("div");

    widget.id = "taxi-notification-widget";

    widget.innerHTML = `

        <div id="taxi-notification-panel">

            <div class="taxi-notification-header">

                <strong>🔔 Notifications</strong>

                <button id="taxi-mark-all">
                    Mark All Read
                </button>

            </div>

            <div id="taxi-notification-list"></div>

        </div>

        <button id="taxi-notification-bell">

            🔔

            <span id="taxi-notification-count">0</span>

        </button>

    `;

    document.body.appendChild(widget);

    document.getElementById("taxi-notification-bell")
        .addEventListener("click", function () {

            document.getElementById("taxi-notification-panel")
                .classList.toggle("open");

            renderNotifications();
        });

    document.getElementById("taxi-mark-all")
        .addEventListener("click", markAllNotificationsRead);

    renderNotifications();
}


// 10. DISPLAY NOTIFICATIONS

function renderNotifications() {

    const user = getNotificationUser();

    const widget = document.getElementById("taxi-notification-widget");

    if (!user || !widget) return;

    const notifications = getMyNotifications();

    const unread = notifications.filter(item => !item.read).length;

    const count = document.getElementById("taxi-notification-count");

    const list = document.getElementById("taxi-notification-list");

    count.textContent = unread > 99 ? "99+" : unread;

    count.style.display = unread ? "flex" : "none";

    if (notifications.length === 0) {

        list.innerHTML = `
            <div class="taxi-no-notifications">
                No notifications yet.
            </div>
        `;

        return;
    }

    list.innerHTML = notifications.map(item => `

        <div class="taxi-notification-item ${item.read ? "" : "unread"}"
             data-id="${item.id}">

            <strong>${escapeNotificationText(item.title)}</strong>

            <p>${escapeNotificationText(item.message)}</p>

            <small>${escapeNotificationText(item.date)}</small>

        </div>

    `).join("");

    list.querySelectorAll(".taxi-notification-item")
        .forEach(element => {

            element.addEventListener("click", function () {
                markNotificationRead(this.dataset.id);
            });

        });
}


// 11. SAFE TEXT

function escapeNotificationText(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

}


// 12. BOOKING NOTIFICATION

// Save original booking function before overriding.
const originalBookRide = window.bookRide;

window.bookRide = function () {

    const beforeIds = getAllRides().map(ride => String(ride.id));

    originalBookRide();

    const rides = getAllRides();

    const newRide = rides.find(ride =>
        !beforeIds.includes(String(ride.id))
    );

    if (!newRide) return;

    addHelloTaxiBookingAlerts(newRide);

};


// 13. SEND BOOKING ALERTS

function addHelloTaxiBookingAlerts(ride) {

    addHelloTaxiNotification(
        ride.customerId,
        "Customer",
        "Booking Successful",
        "Your ride has been booked. Fare: ₹" + ride.fare,
        ride.id
    );

    getDrivers().forEach(driver => {

        addHelloTaxiNotification(
            driver.id,
            "Driver",
            "New Ride Request",
            "New " + ride.taxi + " ride request received.",
            ride.id
        );

    });

}


// 14. DRIVER ACCEPT NOTIFICATION

const originalAcceptDriverRide = window.acceptDriverRide;

window.acceptDriverRide = function (rideId) {

    const before = getAllRides().find(
        ride => String(ride.id) === String(rideId)
    );

    originalAcceptDriverRide(rideId);

    const after = getAllRides().find(
        ride => String(ride.id) === String(rideId)
    );

    if (
        before &&
        after &&
        before.status === "Pending" &&
        after.status === "Accepted"
    ) {

        addHelloTaxiNotification(
            after.customerId,
            "Customer",
            "Driver Accepted Your Ride",
            after.driverName + " accepted your ride. Vehicle: " +
            after.driverVehicle + " (" + after.driverVehicleNumber + ").",
            after.id
        );

    }

};


// 15. RIDE COMPLETED NOTIFICATION

const originalCompleteDriverRide = window.completeDriverRide;

window.completeDriverRide = function (rideId) {

    const before = getAllRides().find(
        ride => String(ride.id) === String(rideId)
    );

    originalCompleteDriverRide(rideId);

    const after = getAllRides().find(
        ride => String(ride.id) === String(rideId)
    );

    if (
        before &&
        after &&
        before.status === "Accepted" &&
        after.status === "Completed"
    ) {

        addHelloTaxiNotification(
            after.customerId,
            "Customer",
            "Ride Completed",
            "Your ride is completed. Thank you for choosing HELLO TAXI!",
            after.id
        );

    }

};


// 16. INITIALIZE NOTIFICATION SYSTEM

document.addEventListener("DOMContentLoaded", function () {

    setupNotifications();

});


// 17. UPDATE WHEN OTHER TAB CHANGES STORAGE

window.addEventListener("storage", function (event) {

    if (
        event.key === HELLO_TAXI_NOTIFICATION_KEY ||
        event.key === "helloTaxiRides"
    ) {
        renderNotifications();
    }

});


// ==================================================
// HELLO TAXI - RIDE COMPLETION + PAYMENT FLOW
// Customer Payment + Driver Cash Confirmation
// ==================================================

const HT_PAYMENT_KEY = "helloTaxiPayments";

// 1. READ RIDES

function htGetRides() {
    try {
        return JSON.parse(localStorage.getItem("helloTaxiRides") || "[]");
    } catch (e) {
        return [];
    }
}

function htSaveRides(rides) {
    localStorage.setItem("helloTaxiRides", JSON.stringify(rides));
}

function htNotify(userId, role, title, message, rideId) {
    if (typeof addHelloTaxiNotification === "function") {
        addHelloTaxiNotification(userId, role, title, message, rideId);
    }
}

// 2. DRIVER CLICKS COMPLETE RIDE
// Ride will NOT complete yet. Payment starts.

function completeDriverRide(rideId) {

    const session = getDriverSession();
    if (!session) return;

    const rides = htGetRides();

    const ride = rides.find(item =>
        String(item.id) === String(rideId) &&
        String(item.driverId) === String(session.id) &&
        item.status === "Accepted"
    );

    if (!ride) {
        alert("Active ride not found!");
        return;
    }

    ride.status = "PaymentDue";
    ride.paymentStatus = "Pending";
    ride.paymentMethod = "";
    ride.paymentRequestedAt = new Date().toLocaleString();

    htSaveRides(rides);

    htNotify(
        ride.customerId,
        "Customer",
        "Payment Required",
        "Your ride is ready for payment. Please pay ₹" + ride.fare + ".",
        ride.id
    );

    htNotify(
        session.id,
        "Driver",
        "Payment Requested",
        "Payment of ₹" + ride.fare + " requested from customer.",
        ride.id
    );

    alert("Payment request sent to customer!");

    renderDriverDashboard();
}


// 3. CUSTOMER PAYMENT WINDOW

function htShowPaymentWindow(rideId) {

    const session = getSession();
    if (!session || session.role !== "Customer") return;

    const ride = htGetRides().find(item =>
        String(item.id) === String(rideId) &&
        String(item.customerId) === String(session.id) &&
        item.status === "PaymentDue"
    );

    if (!ride) return;

    let modal = document.getElementById("ht-payment-modal");

    if (!modal) {
        modal = document.createElement("div");
        modal.id = "ht-payment-modal";

        modal.style.cssText = `
            position:fixed;
            inset:0;
            z-index:100000;
            background:rgba(0,0,0,.85);
            display:flex;
            align-items:center;
            justify-content:center;
            padding:15px;
        `;

        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div style="
            background:#101a28;
            color:white;
            width:100%;
            max-width:420px;
            padding:25px;
            border-radius:18px;
            border:1px solid #ffc400;
            font-family:Arial;
            text-align:center;
        ">
            <h2 style="color:#ffc400;">HELLO TAXI PAYMENT</h2>

            <h1 style="font-size:34px;">₹${Number(ride.fare)}</h1>

            <p>Ride ID: ${ride.id}</p>

            <p style="color:#ffc400;">
                Your ride is waiting for payment.
            </p>

            <h3>Select Payment Method</h3>

            <button onclick="htPayRide('${ride.id}','Cash')"
                style="width:100%;padding:13px;margin:7px 0;
                background:#ffc400;border:0;border-radius:8px;
                font-weight:bold;cursor:pointer;">
                💵 Cash
            </button>

            <button onclick="htPayRide('${ride.id}','UPI')"
                style="width:100%;padding:13px;margin:7px 0;
                background:#ffc400;border:0;border-radius:8px;
                font-weight:bold;cursor:pointer;">
                📱 UPI (Demo)
            </button>

            <button onclick="htPayRide('${ride.id}','Card')"
                style="width:100%;padding:13px;margin:7px 0;
                background:#ffc400;border:0;border-radius:8px;
                font-weight:bold;cursor:pointer;">
                💳 Card (Demo)
            </button>

            <p style="font-size:12px;color:#aaa;">
                Cash payment requires driver confirmation.
            </p>
        </div>
    `;

    modal.style.display = "flex";
}


// 4. CUSTOMER SELECTS PAYMENT METHOD

function htPayRide(rideId, method) {

    const session = getSession();
    if (!session) return;

    const rides = htGetRides();

    const ride = rides.find(item =>
        String(item.id) === String(rideId) &&
        String(item.customerId) === String(session.id) &&
        item.status === "PaymentDue"
    );

    if (!ride || ride.paymentStatus === "Paid") {
        alert("Payment is already completed or unavailable.");
        return;
    }

    ride.paymentMethod = method;
    ride.paymentStatus = method === "Cash"
        ? "Cash Collection Pending"
        : "Paid";

    ride.paymentDate = new Date().toLocaleString();

    if (method === "Cash") {
        ride.status = "PaymentDue";

        htNotify(
            ride.driverId,
            "Driver",
            "Collect Cash Payment",
            "Customer selected Cash. Please collect ₹" +
            ride.fare + " and confirm receipt.",
            ride.id
        );

        alert(
            "Cash selected!\n\nPlease pay ₹" + ride.fare +
            " directly to your driver.\n\nRide will complete after driver confirms cash received."
        );

    } else {
        // DEMO ONLY: No actual money is transferred.
        ride.paymentStatus = "Paid";
        ride.status = "Completed";
        ride.completedAt = new Date().toLocaleString();
        ride.paymentId = "DEMO-" + Date.now();

        htNotify(
            ride.driverId,
            "Driver",
            "Payment Completed",
            "Customer completed a " + method +
            " demo payment of ₹" + ride.fare + ".",
            ride.id
        );

        htNotify(
            ride.customerId,
            "Customer",
            "Payment Successful",
            "Your demo payment of ₹" + ride.fare +
            " is marked Paid. Ride completed.",
            ride.id
        );

        alert("Demo Payment Successful!\nRide Completed.");
    }

    htSaveRides(rides);

    const modal = document.getElementById("ht-payment-modal");
    if (modal) modal.remove();

    if (typeof renderDriverDashboard === "function") {
        renderDriverDashboard();
    }
}


// 5. DRIVER CONFIRMS CASH RECEIVED

function htConfirmCashReceived(rideId) {

    const session = getDriverSession();
    if (!session) return;

    const rides = htGetRides();

    const ride = rides.find(item =>
        String(item.id) === String(rideId) &&
        String(item.driverId) === String(session.id)
    );

    if (
        !ride ||
        ride.status !== "PaymentDue" ||
        ride.paymentMethod !== "Cash" ||
        ride.paymentStatus !== "Cash Collection Pending"
    ) {
        alert("Cash payment is not waiting for confirmation.");
        return;
    }

    const confirmed = confirm(
        "Have you actually received ₹" + ride.fare + " cash from customer?"
    );

    if (!confirmed) return;

    ride.paymentStatus = "Paid";
    ride.status = "Completed";
    ride.completedAt = new Date().toLocaleString();
    ride.paymentDate = new Date().toLocaleString();

    htSaveRides(rides);

    htNotify(
        ride.customerId,
        "Customer",
        "Cash Payment Confirmed",
        "Driver confirmed receiving ₹" + ride.fare +
        ". Your ride is completed.",
        ride.id
    );

    htNotify(
        session.id,
        "Driver",
        "Cash Received",
        "Cash payment of ₹" + ride.fare +
        " confirmed successfully.",
        ride.id
    );

    alert("Cash Received Confirmed!\nRide Completed.");

    renderDriverDashboard();
}


// 6. UPDATE DRIVER RIDE CARDS

function renderDriverRideList(containerId, rides, type) {

    const container = document.getElementById(containerId);
    if (!container) return;

    if (rides.length === 0) {
        container.innerHTML = type === "new"
            ? "<p>No new ride requests available.</p>"
            : type === "active"
                ? "<p>No active rides.</p>"
                : "<p>No completed rides yet.</p>";
        return;
    }

    container.innerHTML = rides.slice().reverse().map(ride => {

        let actions = "";

        if (type === "new") {
            actions = `
                <div class="driver-ride-actions">
                    <button onclick="acceptDriverRide('${driverSafeText(ride.id)}')">
                        Accept
                    </button>
                    <button onclick="rejectDriverRide('${driverSafeText(ride.id)}')">
                        Reject
                    </button>
                </div>
            `;
        }

        if (type === "active") {

            if (ride.status === "Accepted") {
                actions = `
                    <button class="complete-ride-btn"
                        onclick="completeDriverRide('${driverSafeText(ride.id)}')">
                        Complete Ride / Request Payment
                    </button>
                `;
            }

            if (ride.status === "PaymentDue") {

                if (ride.paymentMethod === "Cash" &&
                    ride.paymentStatus === "Cash Collection Pending") {

                    actions = `
                        <p style="color:#ffc400;font-weight:bold;">
                            Cash: ₹${Number(ride.fare)} - Waiting for confirmation
                        </p>
                        <button onclick="htConfirmCashReceived('${driverSafeText(ride.id)}')">
                            Confirm Cash Received
                        </button>
                    `;

                } else if (!ride.paymentMethod) {

                    actions = `
                        <p style="color:#ffc400;">
                            Waiting for customer to select payment method.
                        </p>
                    `;

                } else {
                    actions = `
                        <p>Payment: ${driverSafeText(ride.paymentStatus)}</p>
                    `;
                }
            }
        }

        return `
            <article class="driver-ride-card">
                <div class="driver-ride-top">
                    <strong>${driverSafeText(ride.taxi)} Ride</strong>
                    <span>${driverSafeText(ride.status)}</span>
                </div>

                <p><b>Booking ID:</b> ${driverSafeText(ride.id)}</p>
                <p><b>Customer:</b> ${driverSafeText(ride.customerName || "Customer")}</p>
                <p><b>Pickup:</b> ${driverSafeText(ride.pickup)}</p>
                <p><b>Drop:</b> ${driverSafeText(ride.drop)}</p>
                <p><b>Fare:</b> ₹${Number(ride.fare)}</p>
                <p><b>Payment Method:</b> ${driverSafeText(ride.paymentMethod || "Not Selected")}</p>
                <p><b>Payment Status:</b> ${driverSafeText(ride.paymentStatus || "Not Started")}</p>
                <p><b>Booking Date:</b> ${driverSafeText(ride.date)}</p>

                ${actions}
            </article>
        `;
    }).join("");
}


// 7. CUSTOMER PAGE PAYMENT POPUP

function htCheckCustomerPayments() {

    const session = getSession();

    if (!session || session.role !== "Customer") return;

    const rides = htGetRides();

    const pendingRide = rides.find(ride =>
        String(ride.customerId) === String(session.id) &&
        ride.status === "PaymentDue" &&
        !ride.paymentMethod
    );

    if (pendingRide) {
        htShowPaymentWindow(pendingRide.id);
    }
}


// 8. UPDATE PAYMENT WINDOW WHEN ANOTHER TAB CHANGES

window.addEventListener("storage", function(event) {

    if (event.key === "helloTaxiRides") {

        if (typeof renderDriverDashboard === "function") {
            renderDriverDashboard();
        }

        const session = getSession();

        if (session && session.role === "Customer") {
            const rides = htGetRides();

            const pendingRide = rides.find(ride =>
                String(ride.customerId) === String(session.id) &&
                ride.status === "PaymentDue" &&
                !ride.paymentMethod
            );

            if (pendingRide) {
                htShowPaymentWindow(pendingRide.id);
            } else {
                const modal = document.getElementById("ht-payment-modal");
                if (modal) modal.remove();
            }
        }
    }
});


// 9. STARTUP

document.addEventListener("DOMContentLoaded", function() {

    if (window.location.pathname.endsWith("customer.html")) {
        htCheckCustomerPayments();
    }

    if (window.location.pathname.endsWith("driver.html")) {
        if (getDriverSession()) {
            renderDriverDashboard();
        }
    }

});

console.log("HELLO TAXI - Payment Confirmation Flow Ready!");

// =====================================================
// HELLO TAXI - RATING & REVIEW SYSTEM
// ADD THIS CODE AT THE VERY END OF script.js
// =====================================================

const HT_REVIEW_KEY = "helloTaxiReviews";

// 1. GET REVIEWS

function htGetReviews() {
    try {
        const reviews = JSON.parse(
            localStorage.getItem(HT_REVIEW_KEY) || "[]"
        );
        return Array.isArray(reviews) ? reviews : [];
    } catch (error) {
        return [];
    }
}

// 2. SAVE REVIEWS

function htSaveReviews(reviews) {
    localStorage.setItem(
        HT_REVIEW_KEY,
        JSON.stringify(reviews)
    );
}

// 3. SAFE REVIEW TEXT

function htReviewSafeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// 4. FIND PENDING REVIEW

function htGetReviewPendingRide() {
    const session = getSession();

    if (!session || session.role !== "Customer") return null;

    const rides = htGetRides();
    const reviews = htGetReviews();

    return rides.find(ride =>
        String(ride.customerId) === String(session.id) &&
        ride.status === "Completed" &&
        ride.paymentStatus === "Paid" &&
        !reviews.some(review =>
            String(review.rideId) === String(ride.id)
        )
    ) || null;
}

// 5. REVIEW DESIGN

function htAddReviewStyles() {
    if (document.getElementById("ht-review-css")) return;

    const style = document.createElement("style");
    style.id = "ht-review-css";

    style.textContent = `
        #ht-review-modal {
            position: fixed;
            inset: 0;
            z-index: 100001;
            background: rgba(0,0,0,.88);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 15px;
            font-family: Arial, sans-serif;
        }

        .ht-review-box {
            width: 100%;
            max-width: 440px;
            background: #101a28;
            color: white;
            padding: 28px;
            border-radius: 18px;
            border: 1px solid #ffc400;
            text-align: center;
            box-shadow: 0 15px 45px #0009;
        }

        .ht-review-box h2 {
            color: #ffc400;
            margin-top: 0;
        }

        .ht-review-stars {
            display: flex;
            justify-content: center;
            gap: 9px;
            margin: 22px 0;
        }

        .ht-review-star {
            border: none;
            background: transparent;
            color: #777;
            font-size: 38px;
            cursor: pointer;
            padding: 2px;
        }

        .ht-review-star.active {
            color: #ffc400;
        }

        #ht-review-message {
            width: 100%;
            min-height: 100px;
            box-sizing: border-box;
            padding: 13px;
            border-radius: 9px;
            border: 1px solid #34445a;
            background: #08111d;
            color: white;
            resize: vertical;
            margin-bottom: 15px;
        }

        .ht-review-submit {
            width: 100%;
            padding: 13px;
            border: none;
            border-radius: 9px;
            background: #ffc400;
            color: #111;
            font-weight: bold;
            cursor: pointer;
            font-size: 15px;
        }

        .ht-review-later {
            background: transparent;
            color: #aaa;
            border: none;
            margin-top: 14px;
            cursor: pointer;
        }

        .ht-driver-rating-card {
            background: #101a28;
            color: white;
            border: 1px solid #ffc400;
            padding: 16px;
            border-radius: 12px;
            margin: 15px 0;
        }

        .ht-driver-rating-card strong {
            color: #ffc400;
        }

        .ht-review-card {
            background: #0b1421;
            border-left: 3px solid #ffc400;
            padding: 12px;
            border-radius: 8px;
            margin-top: 12px;
            color: white;
        }

        .ht-review-card .stars {
            color: #ffc400;
            font-size: 18px;
        }

        .ht-review-card p {
            color: #ddd;
            overflow-wrap: anywhere;
        }
    `;

    document.head.appendChild(style);
}

// 6. OPEN REVIEW WINDOW

let htSelectedRating = 0;

function htShowReviewWindow(rideId) {
    const session = getSession();
    if (!session || session.role !== "Customer") return;

    const ride = htGetRides().find(item =>
        String(item.id) === String(rideId) &&
        String(item.customerId) === String(session.id) &&
        item.status === "Completed" &&
        item.paymentStatus === "Paid"
    );

    if (!ride) return;

    const reviews = htGetReviews();

    if (reviews.some(review =>
        String(review.rideId) === String(ride.id)
    )) {
        return;
    }

    htSelectedRating = 0;
    htAddReviewStyles();

    let modal = document.getElementById("ht-review-modal");

    if (!modal) {
        modal = document.createElement("div");
        modal.id = "ht-review-modal";
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="ht-review-box">
            <h2>⭐ Rate Your Ride</h2>

            <p>How was your experience with HELLO TAXI?</p>

            <p><b>Driver:</b>
                ${htReviewSafeText(ride.driverName || "Driver")}
            </p>

            <p><b>Booking ID:</b>
                ${htReviewSafeText(ride.id)}
            </p>

            <div class="ht-review-stars">
                ${[1,2,3,4,5].map(number => `
                    <button type="button"
                        class="ht-review-star"
                        onclick="htSelectRating(${number})">
                        ★
                    </button>
                `).join("")}
            </div>

            <p id="ht-rating-label">Select your rating</p>

            <textarea
                id="ht-review-message"
                maxlength="500"
                placeholder="Write your experience (optional)..."
            ></textarea>

            <button class="ht-review-submit"
                onclick="htSubmitReview('${htReviewSafeText(ride.id)}')">
                Submit Review
            </button>

            <br>

            <button class="ht-review-later"
                onclick="htCloseReviewWindow()">
                Maybe Later
            </button>
        </div>
    `;

    modal.style.display = "flex";
}

// 7. SELECT STARS

function htSelectRating(rating) {
    htSelectedRating = Number(rating);

    const stars = document.querySelectorAll(".ht-review-star");

    stars.forEach((star, index) => {
        star.classList.toggle("active", index < rating);
    });

    const labels = {
        1: "Poor",
        2: "Below Average",
        3: "Good",
        4: "Very Good",
        5: "Excellent"
    };

    const label = document.getElementById("ht-rating-label");

    if (label) {
        label.innerText = labels[rating];
    }
}

// 8. CLOSE REVIEW WINDOW

function htCloseReviewWindow() {
    const modal = document.getElementById("ht-review-modal");
    if (modal) modal.remove();
}

// 9. SUBMIT REVIEW

function htSubmitReview(rideId) {
    const session = getSession();

    if (!session || session.role !== "Customer") return;

    if (htSelectedRating < 1 || htSelectedRating > 5) {
        alert("Please select a star rating.");
        return;
    }

    const rides = htGetRides();

    const ride = rides.find(item =>
        String(item.id) === String(rideId) &&
        String(item.customerId) === String(session.id) &&
        item.status === "Completed" &&
        item.paymentStatus === "Paid"
    );

    if (!ride) {
        alert("This completed ride was not found.");
        return;
    }

    const reviews = htGetReviews();

    if (reviews.some(review =>
        String(review.rideId) === String(ride.id)
    )) {
        alert("You have already reviewed this ride.");
        htCloseReviewWindow();
        return;
    }

    const messageElement = document.getElementById("ht-review-message");
    const reviewMessage = messageElement
        ? messageElement.value.trim()
        : "";

    const review = {
        id: Date.now(),
        rideId: ride.id,
        customerId: session.id,
        customerName: session.name,
        driverId: ride.driverId,
        driverName: ride.driverName || "Driver",
        rating: htSelectedRating,
        message: reviewMessage,
        date: new Date().toLocaleString()
    };

    reviews.push(review);
    htSaveReviews(reviews);

    if (typeof htNotify === "function") {
        htNotify(
            ride.driverId,
            "Driver",
            "New Customer Review",
            "You received a " + review.rating +
            "-star rating from " + session.name + ".",
            ride.id
        );
    }

    htCloseReviewWindow();

    alert("Thank you! Your rating and review were submitted.");

    htRenderDriverRating();
    htRenderCompletedRideReviews();
}

// 10. GET DRIVER RATING

function htGetDriverRating(driverId) {
    const reviews = htGetReviews().filter(review =>
        String(review.driverId) === String(driverId)
    );

    if (reviews.length === 0) {
        return {
            average: "0.0",
            total: 0,
            reviews: []
        };
    }

    const total = reviews.reduce(
        (sum, review) => sum + Number(review.rating || 0),
        0
    );

    return {
        average: (total / reviews.length).toFixed(1),
        total: reviews.length,
        reviews: reviews
    };
}

// 11. SHOW DRIVER RATING

function htRenderDriverRating() {
    const session = getDriverSession();
    if (!session) return;

    htAddReviewStyles();

    let card = document.getElementById("ht-driver-rating");

    if (!card) {
        card = document.createElement("div");
        card.id = "ht-driver-rating";

        const profile = document.getElementById("driver-name");

        if (profile && profile.parentElement) {
            profile.parentElement.appendChild(card);
        } else {
            const dashboard = document.getElementById(
                "driver-dashboard-screen"
            );

            if (dashboard) dashboard.prepend(card);
            else return;
        }
    }

    const rating = htGetDriverRating(session.id);

    card.className = "ht-driver-rating-card";

    card.innerHTML = `
        <strong>⭐ My Driver Rating</strong>
        <h2 style="margin:8px 0;">
            ${rating.average} / 5 ⭐
        </h2>
        <p>Total Reviews: ${rating.total}</p>
    `;
}

// 12. SHOW REVIEWS ON COMPLETED RIDE CARDS

function htRenderCompletedRideReviews() {
    const session = getDriverSession();
    if (!session) return;

    const container = document.getElementById(
        "driver-completed-rides"
    );

    if (!container) return;

    const reviews = htGetReviews();

    container.querySelectorAll(".driver-ride-card").forEach(card => {
        const bookingText = card.querySelector("p");

        if (!bookingText) return;

        const match = bookingText.textContent.match(/Booking ID:\s*(.+)/);
        if (!match) return;

        const rideId = match[1].trim();

        const review = reviews.find(item =>
            String(item.rideId) === rideId &&
            String(item.driverId) === String(session.id)
        );

        if (!review) return;

        if (card.querySelector(".ht-review-card")) return;

        const reviewCard = document.createElement("div");
        reviewCard.className = "ht-review-card";

        reviewCard.innerHTML = `
            <strong>Customer Review</strong>
            <div class="stars">
                ${"★".repeat(Number(review.rating))}
                ${"☆".repeat(5 - Number(review.rating))}
            </div>
            <p>${htReviewSafeText(review.message || "No written comment.")}</p>
            <small>${htReviewSafeText(review.customerName)} •
                ${htReviewSafeText(review.date)}</small>
        `;

        card.appendChild(reviewCard);
    });
}

// 13. OVERRIDE DRIVER DASHBOARD
// Keep PaymentDue rides in Active Rides.

function renderDriverDashboard() {
    const session = getDriverSession();
    if (!session) return;

    const rides = getAllRides();

    const newRides = rides.filter(ride =>
        ride.status === "Pending" &&
        !(ride.rejectedBy || []).some(id =>
            String(id) === String(session.id)
        )
    );

    const activeRides = rides.filter(ride =>
        String(ride.driverId) === String(session.id) &&
        ["Accepted", "PaymentDue"].includes(ride.status)
    );

    const completedRides = rides.filter(ride =>
        String(ride.driverId) === String(session.id) &&
        ride.status === "Completed"
    );

    const paidRides = completedRides.filter(ride =>
        ride.paymentStatus === "Paid"
    );

    const earnings = paidRides.reduce(
        (total, ride) => total + Number(ride.fare || 0),
        0
    );

    const newCount = document.getElementById("new-ride-count");
    const activeCount = document.getElementById("active-ride-count");
    const completedCount = document.getElementById("completed-ride-count");
    const earningsElement = document.getElementById("driver-earnings");

    if (newCount) newCount.innerText = newRides.length;
    if (activeCount) activeCount.innerText = activeRides.length;
    if (completedCount) completedCount.innerText = completedRides.length;
    if (earningsElement) earningsElement.innerText = "₹" + earnings;

    renderDriverRideList("driver-new-rides", newRides, "new");
    renderDriverRideList("driver-active-rides", activeRides, "active");
    renderDriverRideList("driver-completed-rides", completedRides, "completed");

    htRenderDriverRating();
    htRenderCompletedRideReviews();
}

// 14. STARTUP AND CUSTOMER REVIEW PROMPT

function htCheckPendingReview() {
    const ride = htGetReviewPendingRide();

    if (ride) {
        htShowReviewWindow(ride.id);
    }
}

document.addEventListener("DOMContentLoaded", function() {
    htAddReviewStyles();

    if (window.location.pathname.endsWith("customer.html")) {
        setTimeout(htCheckPendingReview, 800);
    }

    if (window.location.pathname.endsWith("driver.html")) {
        htRenderDriverRating();
        htRenderCompletedRideReviews();
    }
});

// 15. UPDATE AFTER PAYMENT IN ANOTHER TAB

window.addEventListener("storage", function(event) {
    if (event.key === "helloTaxiRides") {
        if (window.location.pathname.endsWith("customer.html")) {
            htCheckPendingReview();
        }

        if (window.location.pathname.endsWith("driver.html")) {
            renderDriverDashboard();
        }
    }

    if (event.key === HT_REVIEW_KEY) {
        if (window.location.pathname.endsWith("driver.html")) {
            htRenderDriverRating();
            htRenderCompletedRideReviews();
        }
    }
});

console.log("HELLO TAXI - Rating & Review System Ready!");
// =====================================
// CUSTOMER SPECIAL BOOKING HISTORY
// =====================================

function displayCustomerSpecialBookings() {

    const bookings = JSON.parse(
        localStorage.getItem("helloTaxiSpecialBookings") || "[]"
    );

    const area = document.getElementById("customerSpecialList");

    if (!area) return;

    if (bookings.length === 0) {
        area.innerHTML = "<p>No special bookings found.</p>";
        return;
    }

    area.innerHTML = bookings.map((booking, index) => `

        <div class="customer-special-card">

            <h3>🚕 Special Booking #${index + 1}</h3>

            <p><b>Booking Type:</b> ${escapeHTML(booking.type)}</p>
            <p><b>Pickup:</b> ${escapeHTML(booking.pickup)}</p>
            <p><b>Destination:</b> ${escapeHTML(booking.destination)}</p>
            <p><b>Date:</b> ${escapeHTML(booking.date)}</p>
            <p><b>Time:</b> ${escapeHTML(booking.time)}</p>
            <p><b>Vehicle:</b> ${escapeHTML(booking.vehicle)}</p>
            <p><b>Passengers:</b> ${Number(booking.passengers) || 0}</p>
            <p><b>Fare:</b> ₹${Number(booking.fare) || 0}</p>

            <div class="special-status">
                Status: ${escapeHTML(booking.status || "Pending")}
            </div>

        </div>

    `).join("");
}


// =====================================
// CUSTOMER SPECIAL BOOKING STARTUP
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    if (window.location.pathname.endsWith("customer.html")) {
        displayCustomerSpecialBookings();
    }

});