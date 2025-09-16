const apiKey = '52acf6e38528f7395bf3c7e7e341480e'; 

const cityInput = document.getElementById('city-input');
const searchButton = document.getElementById('search-button');
const weatherDashboard = document.getElementById('weather-dashboard');
const cityNameDisplay = document.getElementById('city-name');
const currentTimeDisplay = document.getElementById('current-time');
const temperatureDisplay = document.getElementById('temperature');
const weatherDescriptionDisplay = document.getElementById('weather-description');
const weatherIconDisplay = document.getElementById('weather-icon');

const feelsLikeDisplay = document.getElementById('feels-like');
const windSpeedDisplay = document.getElementById('wind-speed');
const humidityDisplay = document.getElementById('humidity');
const pressureDisplay = document.getElementById('pressure');
const visibilityDisplay = document.getElementById('visibility');
const uvIndexDisplay = document.getElementById('uv-index');

const hourlyList = document.getElementById('hourly-list');
const dailyList = document.getElementById('daily-list');

const errorMessageDisplay = document.getElementById('error-message');
const loadingMessageDisplay = document.getElementById('loading-message');

// --- Event Listeners ---
searchButton.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        fetchWeatherData(city);
    } else {
        displayMessage(errorMessageDisplay, 'Nama kota tidak boleh kosong.');
    }
});

cityInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        searchButton.click();
    }
});

document.addEventListener('DOMContentLoaded', () => {
    fetchWeatherData('Plered'); 
});

// --- Main Fetch Function ---
async function fetchWeatherData(city) {
    displayMessage(loadingMessageDisplay, 'Memuat data...');
    hideWeatherDashboard();
    hideMessage(errorMessageDisplay);

    if (!apiKey || apiKey === 'MASUKKAN_API_KEY_KAMU_DISINI') {
        displayMessage(errorMessageDisplay, 'API Key belum dimasukkan di main.js');
        hideMessage(loadingMessageDisplay);
        return;
    }

    try {
        const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric&lang=id`;
        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric&lang=id`;

        const [currentWeatherResponse, forecastResponse] = await Promise.all([
            fetch(currentWeatherUrl),
            fetch(forecastUrl)
        ]);

        if (!currentWeatherResponse.ok) {
            handleError(currentWeatherResponse.status);
            return;
        }
        if (!forecastResponse.ok) {
            handleError(forecastResponse.status);
            return;
        }

        const currentWeatherData = await currentWeatherResponse.json();
        const forecastData = await forecastResponse.json();

        displayCurrentWeather(currentWeatherData);
        displayHourlyForecast(forecastData);
        displayDailyForecast(forecastData);
        updateDynamicBackground(currentWeatherData);
        
        hideMessage(loadingMessageDisplay);
        showWeatherDashboard();

    } catch (error) {
        hideMessage(loadingMessageDisplay);
        displayMessage(errorMessageDisplay, `Ups, ada masalah jaringan.`);
        console.error("Fetch Error:", error);
    }
}

// --- Display Functions ---
function displayCurrentWeather(data) {
    cityNameDisplay.textContent = data.name;
    const now = new Date();
    currentTimeDisplay.textContent = `Sekarang: ${now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`;

    temperatureDisplay.textContent = `${Math.round(data.main.temp)}°`;
    weatherDescriptionDisplay.textContent = data.weather[0].description;
    weatherIconDisplay.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
    weatherIconDisplay.alt = data.weather[0].description;

    feelsLikeDisplay.textContent = `${Math.round(data.main.feels_like)}°C`;
    windSpeedDisplay.textContent = `${data.wind.speed} m/s`;
    humidityDisplay.textContent = `${data.main.humidity}%`;
    pressureDisplay.textContent = `${data.main.pressure} hPa`;
    visibilityDisplay.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
}

function displayHourlyForecast(data) {
    hourlyList.innerHTML = '';
    data.list.slice(0, 8).forEach(item => {
        const date = new Date(item.dt * 1000);
        const time = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        
        hourlyList.innerHTML += `
            <div class="hourly-item">
                <div class="time">${time}</div>
                <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png" alt="Ikon Per Jam">
                <div class="temp">${Math.round(item.main.temp)}°</div>
            </div>
        `;
    });
}

function displayDailyForecast(data) {
    dailyList.innerHTML = '';
    
    const dailyData = data.list.filter(item => item.dt_txt.includes("12:00:00"));

    dailyData.slice(0, 5).forEach(item => {
        const date = new Date(item.dt * 1000);
        const day = date.toLocaleDateString('id-ID', { weekday: 'long' });

        dailyList.innerHTML += `
            <div class="daily-item">
                <div class="day">${day}</div>
                <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png" alt="${item.weather[0].description}">
                <div class="temp">${Math.round(item.main.temp_max)}° / ${Math.round(item.main.temp_min)}°</div>
            </div>
        `;
    });
}

function updateDynamicBackground(weatherData) {
    const weatherMain = weatherData.weather[0].main.toLowerCase();
    const icon = weatherData.weather[0].icon; 
    const timeOfDay = icon.endsWith('d') ? 'day' : 'night';

    let weatherConditionClass = weatherMain;
    if (['mist', 'haze', 'smoke', 'fog'].includes(weatherMain)) {
        weatherConditionClass = 'mist';
    }
    document.body.className = ''; 
    document.body.classList.add(`${timeOfDay}-${weatherConditionClass}`);
}


// --- UI Helper Functions ---
function displayMessage(element, message) {
    element.textContent = message;
    element.style.display = 'block';
}

function hideMessage(element) {
    element.style.display = 'none';
}

function showWeatherDashboard() {
    weatherDashboard.classList.add('active');
}

function hideWeatherDashboard() {
    weatherDashboard.classList.remove('active');
}

function handleError(status) {
    hideMessage(loadingMessageDisplay);
    if (status === 404) {
        displayMessage(errorMessageDisplay, 'Kota tidak ditemukan. Coba cek ejaannya.');
    } else if (status === 401) {
        displayMessage(errorMessageMessage, 'API Key tidak valid atau salah.');
    } else {
        displayMessage(errorMessageDisplay, `Terjadi kesalahan (Status: ${status}).`);
    }
}