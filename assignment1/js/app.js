
const GEOCODING_URL =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_URL =
    "https://api.open-meteo.com/v1/forecast";

// HTML elements
const searchForm = document.querySelector("#search-form");
const cityInput = document.querySelector("#city-input");
const searchButton = document.querySelector("#search-button");
const searchStatus = document.querySelector("#search-status");
const weatherContent = document.querySelector("#weather-content");

searchForm.addEventListener("submit", handleSearch);

// Main search function
async function handleSearch(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        searchStatus.textContent = "Please enter a city name.";
        return;
    }

    setLoading(true);
    weatherContent.hidden = true;
    searchStatus.textContent = `Searching for ${city}...`;

    try {
        // API 1: Find the city coordinates
        const location = await getCityCoordinates(city);

        // API 2: Get weather using those coordinates
        const weather = await getWeather(
            location.latitude,
            location.longitude
        );

        // Display the results
        displayWeather(location, weather);

        searchStatus.textContent =
            `Weather successfully loaded for ${location.name}.`;

    } catch (error) {
        searchStatus.textContent = error.message;
        weatherContent.hidden = true;
    } finally {
        setLoading(false);
    }
}

// API 1: Geocoding
async function getCityCoordinates(city) {
    const url = new URL(GEOCODING_URL);

    url.searchParams.set("name", city);
    url.searchParams.set("count", "5");
    url.searchParams.set("language", "en");
    url.searchParams.set("format", "json");

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Could not search for this city.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please check the name.");
    }

    return data.results[0];
}

// API 2: Weather Forecast
async function getWeather(latitude, longitude) {
    const url = new URL(WEATHER_URL);

    url.searchParams.set("latitude", latitude);
    url.searchParams.set("longitude", longitude);

    url.searchParams.set(
        "current",
        "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m"
    );

    url.searchParams.set(
        "daily",
        "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max"
    );

    url.searchParams.set("forecast_days", "7");
    url.searchParams.set("timezone", "auto");

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Could not retrieve weather information.");
    }

    return await response.json();
}

// Display a numeric value without turning missing data into zero.
function formatValue(value, unit, decimals = null) {
    if (!Number.isFinite(value)) {
        return "--";
    }

    return `${decimals === null ? value : value.toFixed(decimals)}${unit}`;
}

// Display current weather and forecast
function displayWeather(location, data) {
    const current = data.current;

    const locationDetails = [
        location.admin1,
        location.country
    ].filter(Boolean);

    document.querySelector("#city-name").textContent =
        location.name;

    document.querySelector("#city-meta").textContent =
        locationDetails.join(", ");

    const weatherInfo = getWeatherInfo(current.weather_code);

    document.querySelector("#weather-icon").textContent =
        weatherInfo.icon;

    document.querySelector("#current-description").textContent =
        weatherInfo.description;

    document.querySelector("#current-temp").textContent =
        formatValue(current.temperature_2m, "\u00b0C", 1);

    document.querySelector("#current-time").textContent =
        `Updated: ${current.time.replace("T", " ")}`;

    document.querySelector("#feels-like").textContent =
        formatValue(current.apparent_temperature, "\u00b0C");

    document.querySelector("#humidity").textContent =
        formatValue(current.relative_humidity_2m, "%");

    document.querySelector("#wind-speed").textContent =
        formatValue(current.wind_speed_10m, " km/h");

    document.querySelector("#precipitation").textContent =
        formatValue(current.precipitation, " mm");

    displayForecast(data.daily);
    displayBestDay(data.daily);

    weatherContent.hidden = false;
}

// Display the 7-day forecast
function displayForecast(daily) {
    const forecastList = document.querySelector("#forecast-list");

    forecastList.innerHTML = daily.time.map((date, index) => {

        const dateObject = new Date(`${date}T12:00:00`);

        const dayName = new Intl.DateTimeFormat("en", {
            weekday: "short"
        }).format(dateObject);

        const dateLabel = new Intl.DateTimeFormat("en", {
            month: "short",
            day: "numeric"
        }).format(dateObject);

        const info = getWeatherInfo(daily.weather_code[index]);

        const maxTemp = formatValue(
            daily.temperature_2m_max[index], "\u00b0", 1
        );

        const minTemp = formatValue(
            daily.temperature_2m_min[index], "\u00b0", 1
        );

        const rainProbability = formatValue(
            daily.precipitation_probability_max[index], "%"
        );

        return `
            <div class="forecast-item">

                <div class="forecast-day">
                    <strong>${dayName}</strong>
                    <span>${dateLabel}</span>
                </div>

                <div class="forecast-condition">
                    <span class="forecast-icon" aria-hidden="true">${info.icon}</span>
                    <span>${info.description}</span>
                </div>

                <div class="forecast-temps">
                    <strong>${maxTemp}</strong>
                    <span>${minTemp}</span>
                </div>

                <div class="forecast-rain" title="Maximum precipitation probability">
                    \u{1F4A7} ${rainProbability}
                </div>

            </div>
        `;
    }).join("");
}

// Convert WMO weather codes into descriptions and icons
function getWeatherInfo(code) {
    const conditions = {
        0:  ["\u2600\uFE0F", "Clear sky"],
        1:  ["\u{1F324}\uFE0F", "Mainly clear"],
        2:  ["\u26C5", "Partly cloudy"],
        3:  ["\u2601\uFE0F", "Overcast"],
        45: ["\u{1F32B}\uFE0F", "Fog"],
        48: ["\u{1F32B}\uFE0F", "Fog"],
        51: ["\u{1F326}\uFE0F", "Light drizzle"],
        53: ["\u{1F326}\uFE0F", "Drizzle"],
        55: ["\u{1F327}\uFE0F", "Heavy drizzle"],
        56: ["\u{1F327}\uFE0F", "Freezing drizzle"],
        57: ["\u{1F327}\uFE0F", "Freezing drizzle"],
        61: ["\u{1F327}\uFE0F", "Light rain"],
        63: ["\u{1F327}\uFE0F", "Moderate rain"],
        65: ["\u{1F327}\uFE0F", "Heavy rain"],
        66: ["\u{1F327}\uFE0F", "Freezing rain"],
        67: ["\u{1F327}\uFE0F", "Heavy freezing rain"],
        71: ["\u{1F328}\uFE0F", "Light snow"],
        73: ["\u{1F328}\uFE0F", "Moderate snow"],
        75: ["\u2744\uFE0F", "Heavy snow"],
        77: ["\u2744\uFE0F", "Snow grains"],
        80: ["\u{1F326}\uFE0F", "Rain showers"],
        81: ["\u{1F327}\uFE0F", "Rain showers"],
        82: ["\u26C8\uFE0F", "Heavy rain showers"],
        85: ["\u{1F328}\uFE0F", "Snow showers"],
        86: ["\u2744\uFE0F", "Heavy snow showers"],
        95: ["\u26C8\uFE0F", "Thunderstorm"],
        96: ["\u26C8\uFE0F", "Thunderstorm with hail"],
        99: ["\u26C8\uFE0F", "Thunderstorm with heavy hail"]
    };

    const result = conditions[code] || ["\u{1F321}\uFE0F", "Unknown conditions"];

    return {
        icon: result[0],
        description: result[1]
    };
}

// Loading state
function setLoading(isLoading) {
    searchButton.disabled = isLoading;

    searchButton.textContent = isLoading
        ? "Searching..."
        : "Search Weather";
}



function displayBestDay(daily) {

    let bestIndex = -1;

    for (let i = 0; i < daily.time.length; i++) {

        const rain = daily.precipitation_probability_max[i];
        const temp = daily.temperature_2m_max[i];

        if (!Number.isFinite(rain) || !Number.isFinite(temp)) {
            continue;
        }

        if (
            bestIndex === -1 ||
            rain < daily.precipitation_probability_max[bestIndex] ||
            (
                rain === daily.precipitation_probability_max[bestIndex] &&
                Math.abs(temp - 20) <
                Math.abs(daily.temperature_2m_max[bestIndex] - 20)
            )
        ) {
            bestIndex = i;
        }
    }

    if (bestIndex === -1) {
        document.querySelector("#best-day").textContent =
            "No recommendation available";

        document.querySelector("#best-day-details").textContent =
            "Insufficient forecast data.";

        return;
    }

    const date = new Date(
        daily.time[bestIndex] + "T12:00:00"
    );

    const formattedDate = date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric"
    });

    document.querySelector("#best-day").textContent =
        formattedDate;

    document.querySelector("#best-day-details").textContent =
        `Precipitation chance: ${daily.precipitation_probability_max[bestIndex]}% | ` +
        `Max temperature: ${daily.temperature_2m_max[bestIndex]}\u00b0C. ` +
        `Suggested based on precipitation and temperature.`;
}
