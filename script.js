const CITIES = [
    {
        id: 'london',
        name: 'London',
        timezone: 'Europe/London',
        lat: 51.5074,
        long: -0.1278
    },
    {
        id: 'chennai',
        name: 'Chennai',
        timezone: 'Asia/Kolkata',
        lat: 13.0827,
        long: 80.2707
    },
    {
        id: 'kochi',
        name: 'Kochi',
        timezone: 'Asia/Kolkata',
        lat: 9.9312,
        long: 76.2673
    }
];

// WMO Weather Codes interpretation
const getWeatherDescription = (code) => {
    const codes = {
        0: { desc: 'Clear sky', icon: '☀️' },
        1: { desc: 'Mainly clear', icon: '🌤️' },
        2: { desc: 'Partly cloudy', icon: '⛅' },
        3: { desc: 'Overcast', icon: '☁️' },
        45: { desc: 'Foggy', icon: '🌫️' },
        48: { desc: 'Depositing rime fog', icon: '🌫️' },
        51: { desc: 'Light drizzle', icon: '🌦️' },
        53: { desc: 'Moderate drizzle', icon: '🌦️' },
        55: { desc: 'Dense drizzle', icon: '🌧️' },
        61: { desc: 'Slight rain', icon: '🌧️' },
        63: { desc: 'Moderate rain', icon: '🌧️' },
        65: { desc: 'Heavy rain', icon: '⛈️' },
        71: { desc: 'Slight snow', icon: '🌨️' },
        73: { desc: 'Moderate snow', icon: '🌨️' },
        75: { desc: 'Heavy snow', icon: '❄️' },
        77: { desc: 'Snow grains', icon: '❄️' },
        80: { desc: 'Slight rain showers', icon: '🌦️' },
        81: { desc: 'Moderate rain showers', icon: '🌦️' },
        82: { desc: 'Violent rain showers', icon: '⛈️' },
        95: { desc: 'Thunderstorm', icon: '⚡' },
        96: { desc: 'Thunderstorm with hail', icon: '⛈️' },
        99: { desc: 'Thunderstorm with heavy hail', icon: '⛈️' }
    };
    return codes[code] || { desc: 'Unknown', icon: '❓' };
};

function updateTime() {
    CITIES.forEach(city => {
        const timeEl = document.getElementById(`${city.id}-time`);
        const dateEl = document.getElementById(`${city.id}-date`);

        if (timeEl && dateEl) {
            const now = new Date();
            
            // Time
            const timeOptions = { 
                timeZone: city.timezone, 
                hour: '2-digit', 
                minute: '2-digit',
                second: '2-digit',
                hour12: false 
            };
            timeEl.textContent = new Intl.DateTimeFormat('en-GB', timeOptions).format(now);

            // Date
            const dateOptions = {
                timeZone: city.timezone,
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            };
            dateEl.textContent = new Intl.DateTimeFormat('en-GB', dateOptions).format(now);
        }
    });
}

async function fetchWeather() {
    for (const city of CITIES) {
        try {
            const tempEl = document.getElementById(`${city.id}-temp`);
            const descEl = document.getElementById(`${city.id}-desc`);
            const iconEl = document.getElementById(`${city.id}-icon`);

            if (tempEl) tempEl.classList.add('loading');

            const response = await fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.long}&current_weather=true`
            );
            
            if (!response.ok) throw new Error('Weather API failed');
            
            const data = await response.json();
            const { temperature, weathercode } = data.current_weather;
            const weatherInfo = getWeatherDescription(weathercode);

            if (tempEl) {
                tempEl.classList.remove('loading');
                tempEl.textContent = `${Math.round(temperature)}°C`;
            }
            if (descEl) descEl.textContent = weatherInfo.desc;
            if (iconEl) iconEl.textContent = weatherInfo.icon;

        } catch (error) {
            console.error(`Error fetching weather for ${city.name}:`, error);
            const descEl = document.getElementById(`${city.id}-desc`);
            if (descEl) descEl.textContent = 'Unavailable';
        }
    }
}

// Initial calls
updateTime();
fetchWeather();

// Update time every second
setInterval(updateTime, 1000);

// Update weather every 15 minutes
setInterval(fetchWeather, 15 * 60 * 1000);
