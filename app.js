const cityInput = document.getElementById("cityInput");
const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const icon = document.getElementById("icon");
const loading = document.getElementById("loading");
const error = document.getElementById("error");
const quote = document.getElementById("quote");

const quotes = {
    clear: [
        "A beautiful day begins with a beautiful mindset.",
        "Keep your face always toward the sunshine.",
        "Today is a perfect day to start something new!",
        "Let your light shine as bright as the sun today.",
        "Smooth seas do not make skillful sailors, but the sun makes them smile.",
        "Every day is a chance to be your own sunshine."
    ],
    clouds: [
        "Even the darkest clouds have a silver lining.",
        "Clouds are just passing through. Your strength remains.",
        "Take a moment to enjoy the quiet of a cloudy day.",
        "Peace is seeing the beauty in the overcast sky.",
        "Clouds cannot cover the sun for long. Keep going.",
        "The sun is always there, even behind the clouds."
    ],
    rain: [
        "Life isn't about waiting for the storm to pass, it's about learning to dance in the rain.",
        "Rain is just liquid sunshine. Let it wash away your worries.",
        "Without the rain, there would be no rainbows.",
        "Growth requires a little rain. Keep growing.",
        "Rain showers bring May flowers. Embrace the drizzle.",
        "Let the rain wash away the dust of yesterday."
    ],
    storm: [
        "Stronger than any storm that comes your way.",
        "The storm is an opportunity to show how strong your roots are.",
        "After every storm comes a calm. Hold on.",
        "You are the master of your own weather. Stay calm.",
        "Storms make trees take deeper roots.",
        "Your calm is your superpower in any storm."
    ],
    snow: [
        "Every snowflake is unique, just like you.",
        "Kindness is like snow—it beautifies everything it covers.",
        "Quiet your mind and enjoy the magic of the winter chill.",
        "A snowflake is one of nature's most fragile things, but look what they can do when they stick together."
    ]
};

cityInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        getWeather();
    }
});

async function getWeather() {
    const city = cityInput.value.trim();
    if (city === "") {
        showError("Please enter a city name");
        return;
    }

    loading.style.display = "block";
    error.style.display = "none";

    try {
        // Get coordinates
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);
        const geoData = await geoRes.json();

        if (!geoData.results) {
            showError("City not found");
            return;
        }

        const { latitude, longitude, name, country } = geoData.results[0];

        // Get weather
        const weatherRes = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`
        );
        const weatherData = await weatherRes.json();

        const weather = weatherData.current;

        // Apply animations for text elements
        const elementsToAnimate = [cityName, condition, humidity, wind, quote];
        elementsToAnimate.forEach(el => {
            el.classList.remove('animate-pop');
            void el.offsetWidth; // Trigger reflow
            el.classList.add('animate-pop');
        });

        // Update quote
        displayQuote(weather.weather_code);

        // Temperature Count-Up Animation
        const targetTemp = Math.round(weather.temperature_2m);
        animateValue(temperature, parseInt(temperature.textContent) || 0, targetTemp, 1000);

        cityName.textContent = `${name}, ${country}`;
        condition.textContent = getWeatherText(weather.weather_code);
        humidity.textContent = "Humidity: " + weather.relative_humidity_2m + "%";
        wind.textContent = "Wind: " + weather.wind_speed_10m + " km/h";
        console.log(weather.weather_code);
        // Icon Animation Logic
        icon.textContent = getWeatherIcon(weather.weather_code);
        icon.className = 'weather-icon pulse animate-pop'; // Reset classes
        if (weather.weather_code === 0) icon.classList.add('icon-sun');
        else if (weather.weather_code <= 3) icon.classList.add('icon-cloud');
        else if (weather.weather_code <= 67) icon.classList.add('icon-rain');

        // Lightning flash
        if (weather.weather_code >= 80) {
            const card = document.querySelector('.weather-card');
            card.classList.remove('lightning-bolt');
            void card.offsetWidth;
            card.classList.add('lightning-bolt');
        }

        updateBackgroundEffects(weather.weather_code);
        changeBackground(weather.weather_code);

        loading.style.display = "none";
    }
    catch {
        showError("Something went wrong");
    }
}

function showError(message) {
    loading.style.display = "none";
    error.style.display = "block";
    error.textContent = message;
}

function getWeatherText(code) {
    if (code === 0) return "Clear Sky";
    if (code <= 3) return "Partly Cloudy";
    if (code <= 67) return "Rainy";
    if (code <= 77) return "Snow";
    return "Stormy";
}

function getWeatherIcon(code) {
    if (code === 0) return "☀️";
    if (code <= 3) return "☁️";
    if (code <= 67) return "🌧️";
    if (code <= 77) return "❄️";
    return "⛈️";
}

function changeBackground(code) {
    const body = document.body;
    if (code === 0) {
        body.style.background = "linear-gradient(135deg,#fceabb,#f8b500)";
    } else if (code <= 3) {
        body.style.background = "linear-gradient(135deg,#bdc3c7,#2c3e50)";
    } else if (code <= 67) {
        body.style.background = "linear-gradient(135deg,#4b79a1,#283e51)";
    } else {
        body.style.background = "linear-gradient(135deg,#141E30,#243B55)";
    }
}

function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start) + "°C";
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

function updateBackgroundEffects(code) {
    // Remove existing effects
    const existingClouds = document.querySelector('.bg-clouds');
    const existingRain = document.querySelector('.bg-rain');
    if (existingClouds) existingClouds.remove();
    if (existingRain) existingRain.remove();

    // Clear existing particles
    document.querySelectorAll('.particle').forEach(p => p.remove());
    if (window.particleInterval) {
        clearInterval(window.particleInterval);
        window.particleInterval = null;
    }

    // Determine particle icon based on weather code
    let pIcon = '🌸';
    if (code === 0) pIcon = '🌸';
    else if (code <= 3) pIcon = '🍂';
    else if (code <= 67) pIcon = '💧';
    else if (code <= 77) pIcon = '❄️';
    else pIcon = '⚡';

    // Start spawning particles for ALL weather types
    window.particleInterval = setInterval(() => spawnParticle(pIcon), 600);

    // Add CSS background overlays for specific conditions
    if (code > 0 && code <= 3) {
        const clouds = document.createElement('div');
        clouds.className = 'bg-clouds';
        document.body.appendChild(clouds);
    } else if (code > 3 && code <= 67) {
        const rain = document.createElement('div');
        rain.className = 'bg-rain';
        document.body.appendChild(rain);
    }
}

function displayQuote(code) {
    let category = "clear";
    if (code === 0) category = "clear";
    else if (code <= 3) category = "clouds";
    else if (code <= 67) category = "rain";
    else if (code <= 77) category = "snow";
    else category = "storm";

    const possibleQuotes = quotes[category] || quotes["clear"];
    const randomQuote = possibleQuotes[Math.floor(Math.random() * possibleQuotes.length)];
    quote.textContent = `"${randomQuote}"`;
}

function spawnParticle(icon) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.innerHTML = icon;
    particle.style.left = Math.random() * 100 + 'vw';
    particle.style.animationDuration = (Math.random() * 3 + 4) + 's';
    particle.style.fontSize = (Math.random() * 10 + 15) + 'px';
    document.body.appendChild(particle);

    setTimeout(() => {
        particle.remove();
    }, 7000);
}