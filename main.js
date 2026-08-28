// ========================================
// WEATHERLY - OPEN-METEO API
// ========================================

// Open-Meteo APIs
const GEOCODING_API =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_API =
    "https://api.open-meteo.com/v1/forecast";

const REVERSE_GEOCODING_API =
    "https://api.bigdatacloud.net/data/reverse-geocode-client";


// ========================================
// HTML ELEMENTS
// ========================================

const cityInput =
    document.getElementById("cityInput");

const searchBtn =
    document.getElementById("searchBtn");

const locationBtn =
    document.getElementById("locationBtn");

const loadingState =
    document.getElementById("loadingState");

const errorState =
    document.getElementById("errorState");

const errorMessage =
    document.getElementById("errorMessage");

const weatherCard =
    document.getElementById("weather");

const cityName =
    document.getElementById("cityName");

const weatherDescription =
    document.getElementById("weatherDescription");

const temperature =
    document.getElementById("temperature");

const feelsLike =
    document.getElementById("feelsLike");

const humidity =
    document.getElementById("humidity");

const windSpeed =
    document.getElementById("windSpeed");

const visibility =
    document.getElementById("visibility");

const weatherIcon =
    document.getElementById("weatherIcon");

const forecastContainer =
    document.getElementById("forecastContainer");

const recentSearches =
    document.getElementById("recentSearches");

const clearSearches =
    document.getElementById("clearSearches");




//===========================================


locationBtn.addEventListener(
    "click",
    getWeatherByLocation
);

// ========================================
// SEARCH CITY
// ========================================

async function getWeatherByCity(city,
    saveSearch = true) {

    if (!city) {

        showError("Please enter a city name.");

        return;
    }

    showLoading();

    try {

        // ========================================
        // STEP 1: FIND CITY
        // ========================================

        const geoResponse = await fetch(
            `${GEOCODING_API}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {

            throw new Error(
                "Unable to search for this city."
            );
        }

        const geoData =
            await geoResponse.json();

        if (
            !geoData.results ||
            geoData.results.length === 0
        ) {

            throw new Error(
                "City not found. Please check the spelling."
            );
        }

        const location =
            geoData.results[0];

        const latitude =
            location.latitude;

        const longitude =
            location.longitude;


        // ========================================
        // STEP 2: GET WEATHER
        // ========================================

        const weatherResponse = await fetch(
            `${WEATHER_API}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=visibility&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
        );

        if (!weatherResponse.ok) {

            throw new Error(
                "Unable to get weather information."
            );
        }

        const weatherData =
            await weatherResponse.json();

        latestWeatherData = weatherData;
        


        console.log("Location:", location);
        console.log("Weather:", weatherData);


        // ========================================
        // STEP 3: DISPLAY WEATHER
        // ========================================
        latestWeatherData = weatherData;
        latestLocation = location;

        displayWeather(
            location,
            weatherData
            );
        if (saveSearch) {

             saveRecentSearch(
             location.name
             );

            }  

    } catch (error) {

        console.error(
            "Weather Error:",
            error
        );

        showError(
            error.message
        );

    } finally {

        hideLoading();

    }
}

// ========================================
// DISPLAY CURRENT WEATHER
// ========================================

function displayWeather(
    location,
    data
) {

    const current =
        data.current;


    // City
    cityName.textContent =
        `${location.name}, ${location.country_code}`;


    // Temperature
   temperature.textContent =
    Math.round(current.temperature_2m);


    // Feels like
   feelsLike.textContent =
    `${Math.round(current.apparent_temperature)}°C`;


    // Humidity
    humidity.textContent =
        `${current.relative_humidity_2m}%`;


    // Wind
    windSpeed.textContent =
        `${Math.round(
            current.wind_speed_10m
        )} km/h`;


    // Weather description
    const description =
        getWeatherDescription(
            current.weather_code
        );

    weatherDescription.textContent =
        description;


    // Weather icon
    updateWeatherIcon(
        current.weather_code
    );


    // ========================================
    // VISIBILITY
    // ========================================

    if (
        data.hourly &&
        data.hourly.visibility
    ) {

        const currentTime =
            data.current.time;

        const index =
            data.hourly.time.indexOf(
                currentTime
            );

        if (index !== -1) {

            const visibilityKm =
                data.hourly.visibility[index] / 1000;

            visibility.textContent =
                `${visibilityKm.toFixed(1)} km`;

        } else {

            visibility.textContent =
                "--";

        }

    } else {

        visibility.textContent =
            "--";

    }


    // ========================================
    // 5-DAY FORECAST
    // ========================================

    displayForecast(data);


    // Show weather card
    weatherCard.style.display =
        "block";
}

// ========================================
// WEATHER DESCRIPTION
// ========================================

function getWeatherDescription(code) {

    const weatherCodes = {

        0: "Clear sky",

        1: "Mainly clear",

        2: "Partly cloudy",

        3: "Overcast",

        45: "Fog",

        48: "Depositing rime fog",

        51: "Light drizzle",

        53: "Moderate drizzle",

        55: "Dense drizzle",

        56: "Light freezing drizzle",

        57: "Dense freezing drizzle",

        61: "Slight rain",

        63: "Moderate rain",

        65: "Heavy rain",

        66: "Light freezing rain",

        67: "Heavy freezing rain",

        71: "Slight snow",

        73: "Moderate snow",

        75: "Heavy snow",

        77: "Snow grains",

        80: "Slight rain showers",

        81: "Moderate rain showers",

        82: "Violent rain showers",

        85: "Slight snow showers",

        86: "Heavy snow showers",

        95: "Thunderstorm",

        96: "Thunderstorm with slight hail",

        99: "Thunderstorm with heavy hail"

    };

    return (
        weatherCodes[code] ||
        "Unknown weather"
    );
}


// ========================================
// CURRENT WEATHER ICON
// ========================================

function updateWeatherIcon(code) {

    let icon =
        "bi-cloud-fill";


    if (code === 0) {

        icon =
            "bi-sun-fill";

    } else if (
        code === 1 ||
        code === 2
    ) {

        icon =
            "bi-cloud-sun-fill";

    } else if (code === 3) {

        icon =
            "bi-cloud-fill";

    } else if (
        code === 45 ||
        code === 48
    ) {

        icon =
            "bi-cloud-fog-fill";

    } else if (
        code >= 51 &&
        code <= 67
    ) {

        icon =
            "bi-cloud-rain-fill";

    } else if (
        code >= 71 &&
        code <= 86
    ) {

        icon =
            "bi-snow";

    } else if (code >= 95) {

        icon =
            "bi-cloud-lightning-fill";
    }


    weatherIcon.className =
        `bi ${icon}`;
}


// ========================================
// 5-DAY FORECAST
// ========================================

function displayForecast(data) {

    const daily =
        data.daily;


    // Clear previous forecast
    forecastContainer.innerHTML = "";


    // Show next 5 days
    for (
        let i = 1;
        i <= 5;
        i++
    ) {

        const date =
            new Date(
                daily.time[i]
            );


        const dayName =
            date.toLocaleDateString(
                "en-US",
                {
                    weekday: "short"
                }
            );


      const maxTemp =
           Math.round(
           daily.temperature_2m_max[i]
           );

     const minTemp =
           Math.round(
           daily.temperature_2m_min[i]
           );


        const weatherCode =
            daily.weather_code[i];


        const description =
            getWeatherDescription(
                weatherCode
            );


        const icon =
            getForecastIcon(
                weatherCode
            );


        // ========================================
        // CREATE BOOTSTRAP COLUMN
        // ========================================

        const column =
            document.createElement("div");

        column.className =
            "col-12 col-sm-6 col-lg";


        // ========================================
        // CREATE FORECAST CARD
        // ========================================

        column.innerHTML = `

            <div class="forecast-card">

                <p class="forecast-day">
                    ${dayName}
                </p>

                <i class="bi ${icon}"></i>

                <h5>
                    ${description}
                </h5>

                <p>
                    <strong>
                        ${maxTemp}°C
                    </strong>

                    /

                   ${minTemp}°C
                </p>

            </div>

        `;


        forecastContainer.appendChild(
            column
        );
    }
}


// ========================================
// FORECAST ICON
// ========================================

function getForecastIcon(code) {

    if (code === 0) {

        return "bi-sun-fill";

    }


    if (
        code === 1 ||
        code === 2
    ) {

        return "bi-cloud-sun-fill";

    }


    if (code === 3) {

        return "bi-cloud-fill";

    }


    if (
        code === 45 ||
        code === 48
    ) {

        return "bi-cloud-fog-fill";

    }


    if (
        code >= 51 &&
        code <= 67
    ) {

        return "bi-cloud-rain-fill";

    }


    if (
        code >= 71 &&
        code <= 86
    ) {

        return "bi-snow";

    }


    if (code >= 95) {

        return "bi-cloud-lightning-fill";

    }


    return "bi-cloud-fill";
}


// ========================================
// SEARCH BUTTON
// ========================================

searchBtn.addEventListener(
    "click",
    () => {

        const city =
            cityInput.value.trim();

        getWeatherByCity(city);

    }
);
// ========================================
// USE MY LOCATION BUTTON
// ========================================

locationBtn.addEventListener(
    "click",
    () => {

        getWeatherByLocation();

    }
);

// ========================================
// ENTER KEY SEARCH
// ========================================

cityInput.addEventListener(
    "keydown",
    (event) => {

        if (event.key === "Enter") {

            const city =
                cityInput.value.trim();

            getWeatherByCity(city);

        }

    }
);


// ========================================
// LOADING STATE
// ========================================

function showLoading() {

    loadingState.style.display =
        "block";

    errorState.style.display =
        "none";
}


function hideLoading() {

    loadingState.style.display =
        "none";
}


// ========================================
// ERROR STATE
// ========================================

function showError(message) {

    errorMessage.textContent =
        message;

    errorState.style.display =
        "block";

    weatherCard.style.display =
        "none";
}


// ========================================
// DEFAULT CITY
// ========================================

getWeatherByCity(
    "Kochi",
    false
);
// ========================================
// USE MY LOCATION
// ========================================

function getWeatherByLocation() {

    if (!navigator.geolocation) {

        showError(
            "Geolocation is not supported by your browser."
        );

        return;
    }

    showLoading();

    navigator.geolocation.getCurrentPosition(

        async (position) => {

            const latitude =
                position.coords.latitude;

            const longitude =
                position.coords.longitude;

            console.log(
                "Latitude:",
                latitude
            );

            console.log(
                "Longitude:",
                longitude
            );


            try {

                const weatherResponse =
                    await fetch(
                        `${WEATHER_API}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=visibility&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
                    );


                if (!weatherResponse.ok) {

                    throw new Error(
                        "Unable to get weather information."
                    );

                }


                const weatherData =
                    await weatherResponse.json();


                console.log(
                    "Location Weather:",
                    weatherData
                );


                // Create location object
                const location = {

                    name: "My Location",

                    country_code: ""

                };


                // Display weather
                displayWeather(
                    location,
                    weatherData
                );


                // Display forecast
                displayForecast(
                    weatherData
                );


            } catch (error) {

                console.error(
                    "Location Weather Error:",
                    error
                );

                showError(
                    "Unable to get weather information."
                );

            } finally {

                hideLoading();

            }

        },


        (error) => {

            hideLoading();


            if (error.code === 1) {

                showError(
                    "Location permission was denied. Please allow location access."
                );

            } else if (error.code === 2) {

                showError(
                    "Your location could not be determined."
                );

            } else if (error.code === 3) {

                showError(
                    "Location request timed out. Please try again."
                );

            } else {

                showError(
                    "Unable to get your location."
                );

            }

        },


        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }

    );
}
// ========================================
// RECENT SEARCHES
// ========================================

const RECENT_SEARCHES_KEY =
    "weatherlyRecentSearches";


// Get saved searches
function getRecentSearches() {

    const searches =
        localStorage.getItem(
            RECENT_SEARCHES_KEY
        );

    return searches
        ? JSON.parse(searches)
        : [];
}


// Save a city
function saveRecentSearch(city) {

    let searches =
        getRecentSearches();


    // Remove duplicate city
    searches =
        searches.filter(
            item =>
                item.toLowerCase() !==
                city.toLowerCase()
        );


    // Add newest city at beginning
    searches.unshift(city);


    // Keep only 5 searches
    searches =
        searches.slice(0, 5);


    // Save to localStorage
    localStorage.setItem(
        RECENT_SEARCHES_KEY,
        JSON.stringify(searches)
    );


    displayRecentSearches();
}


// Display searches
function displayRecentSearches() {

    const searches =
        getRecentSearches();


    recentSearches.innerHTML = "";


    // No searches
    if (searches.length === 0) {

        recentSearches.innerHTML = `
            <p class="no-searches">
                No recent searches yet.
            </p>
        `;

        return;
    }


    // Create search buttons
    searches.forEach(city => {

        const button =
            document.createElement("button");


        button.className =
            "recent-search";


        button.type =
            "button";


        button.innerHTML = `
            <i class="bi bi-clock-history"></i>
            ${city}
        `;


        // Search city when clicked
        button.addEventListener(
            "click",
            () => {

                cityInput.value =
                    city;

                getWeatherByCity(
                    city
                );

            }
        );


        recentSearches.appendChild(
            button
        );

    });
}


// ========================================
// CLEAR SEARCH HISTORY
// ========================================

clearSearches.addEventListener(
    "click",
    () => {

        localStorage.removeItem(
            RECENT_SEARCHES_KEY
        );

        displayRecentSearches();

    }
);


// Display saved searches
displayRecentSearches();
// ========================================
// TEMPERATURE CONVERSION
// ========================================

function convertTemperature(
    celsius
) {

    if (currentUnit === "F") {

        return Math.round(
            (celsius * 9 / 5) + 32
        );

    }

    return Math.round(celsius);
}
// ========================================
// °C / °F TOGGLE
// ========================================

unitToggle.addEventListener(
    "click",
    () => {

        // Switch unit
        currentUnit =
            currentUnit === "C"
                ? "F"
                : "C";


        // Update button text
        unitToggle.textContent =
            `°${currentUnit}`;


        // Refresh weather display
        if (
            latestWeatherData &&
            latestLocation
        ) {

            displayWeather(
                latestLocation,
                latestWeatherData
            );

        }

    }
);