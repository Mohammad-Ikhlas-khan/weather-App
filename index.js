const userTab = document.querySelector("[data-userWeather]");
const searchTab = document.querySelector("[data-searchWeather]");
const userContainer = document.querySelector(".weather-container");

const grantAccessContainer = document.querySelector(".grant-location-container");
const searchForm = document.querySelector("[data-searchForm]");
const loadingScreen = document.querySelector(".loading-container");
const userInfoContainer = document.querySelector(".user-info-container");
const daysSelect = document.getElementById('days-select');


let weatherData = null; // global to hold current weather data

daysSelect.addEventListener('change', (e) => {
  console.log("Days changed to:", e.target.value);
  const days = parseInt(e.target.value);
  if(weatherData) {
    renderWeatherInfo(weatherData, days); // re-render with updated days
  }
});

//initially vairables needed
  

let oldTab = userTab;
const API_KEY = "d1845658f92b31c64bd94f06f7188c9c";
oldTab.classList.add("current-tab");
getfromSessionStorage();

function switchTab(newTab) {
     console.log("Switching tab to:", newTab);
    if(newTab != oldTab) {
        oldTab.classList.remove("current-tab");
        oldTab = newTab;
        oldTab.classList.add("current-tab");
         
        daysSelect.value = "1"; // Reset days selection when switching tabs
        if(!searchForm.classList.contains("active")) {
            console.log("Showing search form, hiding user info");
            userInfoContainer.classList.remove("active");
            grantAccessContainer.classList.remove("active");
            searchForm.classList.add("active");
        }
        else {
        
            console.log("Hiding search form and showing user info");
            searchForm.classList.remove("active");
            userInfoContainer.classList.remove("active");
            
            if (weatherData) {
                renderWeatherInfo(weatherData, 1);
            }
            getfromSessionStorage();
        }
    }
}


userTab.addEventListener("click", () => {
    //pass clicked tab as input paramter
    switchTab(userTab);
});

searchTab.addEventListener("click", () => {
    //pass clicked tab as input paramter
    switchTab(searchTab);
});

//check if cordinates are already present in session storage
function getfromSessionStorage() {
    const localCoordinates = sessionStorage.getItem("user-coordinates");
    if(!localCoordinates) {
        //if cordinates are not present, grant access container
        grantAccessContainer.classList.add("active");
    }
    else {
        const coordinates = JSON.parse(localCoordinates);
        fetchUserWeatherInfo(coordinates);
    }

}

async function fetchUserWeatherInfo(coordinates) {
    const {lat, lon} = coordinates;
    // make grantcontainer invisible
    grantAccessContainer.classList.remove("active");
    //make loader visible
    loadingScreen.classList.add("active");

    //API CALL
    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
          );
        const  data = await response.json();

        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");
         weatherData = data; 
        renderWeatherInfo(data);
    }
    catch(err) {
        loadingScreen.classList.remove("active");
        //HW

    }

}

function renderWeatherInfo(weatherInfo,days=1) {
    //fistly, we have to fethc the elements 
    console.log("Re-rendering for days:", days);
    const forecastContainer = document.querySelector(".forecast-container");
    forecastContainer.innerHTML = "";
    const cityName = document.querySelector("[data-cityName]");
    const countryIcon = document.querySelector("[data-countryIcon]");

    //fetch values from weatherINfo object and put it UI elements
    cityName.innerText = weatherInfo.city.name;
    countryIcon.src = `https://flagcdn.com/144x108/${weatherInfo.city.country.toLowerCase()}.png`;
    const totalSteps = days * 8;
    const forecastToShow = weatherInfo.list.slice(0, totalSteps);
    forecastToShow.forEach(forecast => {
    const date = new Date(forecast.dt * 1000);
    const card = document.createElement("div");
    card.classList.add("parameter-container"); // Keep your CSS

    card.innerHTML = `
        <p>${date.toLocaleString()}</p>

        <p data-weatherDesc>${forecast.weather[0].description}</p>
        <img data-weatherIcon src="http://openweathermap.org/img/wn/${forecast.weather[0].icon}@2x.png" alt="icon">
        <p data-temp>${forecast.main.temp} °C</p>

        <div class="parameter">
            <img src="./assets/wind.png">
            <p>windspeed</p>
            <p data-windspeed>${forecast.wind.speed} m/s</p>
        </div>
        <div class="parameter">
            <img src="./assets/humidity.png">
            <p>humidity</p>
            <p data-humidity>${forecast.main.humidity}%</p>
        </div>
        <div class="parameter">
            <img src="./assets/cloud.png">
            <p>Clouds</p>
            <p data-cloudiness>${forecast.clouds.all}%</p>
        </div>
    `;
    forecastContainer.appendChild(card);
});


}

function getLocation() {
    if(navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(showPosition);
    }
    else {
        //HW - show an alert for no gelolocation support available
    }
}

function showPosition(position) {

    const userCoordinates = {
        lat: position.coords.latitude,
        lon: position.coords.longitude,
    }

    sessionStorage.setItem("user-coordinates", JSON.stringify(userCoordinates));
    fetchUserWeatherInfo(userCoordinates);

}

const grantAccessButton = document.querySelector("[data-grantAccess]");
grantAccessButton.addEventListener("click", getLocation);

const searchInput = document.querySelector("[data-searchInput]");

searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    let cityName = searchInput.value;

    if(cityName === "")
        return;
    else 
        fetchSearchWeatherInfo(cityName);
})

async function fetchSearchWeatherInfo(city) {
    loadingScreen.classList.add("active");
    userInfoContainer.classList.remove("active");
    grantAccessContainer.classList.remove("active");

    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
          );
        const data = await response.json();
        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");
        weatherData = data; // store the fetched data globally
        daysSelect.value = "1"; // Reset to 1 day on new search
        renderWeatherInfo(data);

    }
    catch(err) {
        //hW
    }
}