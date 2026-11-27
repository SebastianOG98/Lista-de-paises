const searchInput = document.querySelector("#search");
const container = document.querySelector(".container");
const body = document.querySelector(".main");
const loader = document.querySelector(".loader");
const formContainer = document.querySelector(".form-container");
const title = document.querySelector(".title");
const form = document.querySelector("form");

// Evita que la página se recargue si el usuario presiona Enter en el input
form.addEventListener("submit", (e) => e.preventDefault());

const API_URL = "https://api.restcountries.com/countries/v5";
const API_KEY = "rc_live_916c1ceb3db24b8ca2e3994c322ba27b";
const API_KEY_CLIMA = "3e14c80b754d116d4f66d7b08f8cf357";
let countries = [];

// Función que pide los países
const getCountries = async (countryName) => {
  try {
    const response = await fetch(`${API_URL}/name?q=${countryName}`, {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });
    const responseData = await response.json();
    return responseData.data.objects;
  } catch (error) {
    console.log(error);
  }
};

// Función que pide el clima actual de la capital (OpenWeatherMap)
const getWeather = async (capital) => {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(capital)}&appid=${API_KEY_CLIMA}&units=metric&lang=es`
    );
    return await response.json();
  } catch (error) {
    console.log("Error al obtener el clima:", error);
    return null;
  }
};

// Función reutilizable para mostrar la tarjeta detallada de un país + su clima
const renderCountryDetail = async (country) => {
  const name =
    country.names?.translations?.spa?.common ||
    country.names?.common ||
    "Sin nombre";

  const alpha2 = country.codes?.alpha_2?.toLowerCase();
  const flagUrl = alpha2 ? `https://flagcdn.com/${alpha2}.svg` : "";
  const capital = country.capitals?.[0]?.name || "No disponible";
  const population = country.population
    ? Number(country.population).toLocaleString("es-ES")
    : "No disponible";
  const region = country.region || "No disponible";

  container.innerHTML = `<p>Cargando datos de ${name}...</p>`;

  let weatherHTML = `<p class="weather-unavailable">Clima no disponible para esta capital</p>`;

  if (capital !== "No disponible") {
    const weatherData = await getWeather(capital);

    if (weatherData && weatherData.cod === 200) {
      const temp = Math.round(weatherData.main.temp);
      const description = weatherData.weather[0].description;
      const icon = weatherData.weather[0].icon;

      weatherHTML = `
        <div class="weather-box">
          <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${description}">
          <div>
            <p class="temp">${temp} °C</p>
            <p class="weather-desc">${description}</p>
          </div>
        </div>
      `;
    }
  }

  container.innerHTML = `
    <div class="country-detail">
      <img class="detail-flag" src="${flagUrl}" alt="Bandera de ${name}">
      <h2>${name}</h2>
      <div class="detail-info">
        <p><strong>Capital:</strong> ${capital}</p>
        <p><strong>Habitantes:</strong> ${population}</p>
        <p><strong>Región:</strong> ${region}</p>
      </div>
      ${weatherHTML}
    </div>
  `;
};

searchInput.addEventListener("input", async (e) => {
  const query = e.target.value.trim();

  if (!query) {
    container.innerHTML = "";
    return;
  }

  countries = await getCountries(query);

  if (!Array.isArray(countries)) return;

  const filteredCountries = countries.filter((country) =>
    country.names?.translations?.spa?.common
      ?.toLowerCase()
      .startsWith(query.toLowerCase()),
  );

  container.innerHTML = "";

  // 1. Más de 10 resultados
  if (filteredCountries.length > 10) {
    container.innerHTML = `<p>Hay ${filteredCountries.length} resultados. Escribe una búsqueda más específica.</p>`;
  } 
  // 2. Exactamente 1 país -> Ficha completa directa
  else if (filteredCountries.length === 1) {
    renderCountryDetail(filteredCountries[0]);
  } 
  // 3. Entre 2 y 10 resultados -> Lista seleccionable
  else if (filteredCountries.length > 0) {
    container.innerHTML = filteredCountries
      .map((country, index) => {
        const name =
          country.names?.translations?.spa?.common ||
          country.names?.common ||
          "Sin nombre";
        const alpha2 = country.codes?.alpha_2?.toLowerCase();
        const flagUrl = alpha2 ? `https://flagcdn.com/${alpha2}.svg` : "";

        return `
          <div class="country-card" data-index="${index}">
            <img src="${flagUrl}" alt="Bandera de ${name}">
            <span>${name}</span>
          </div>
        `;
      })
      .join("");

    // Agregamos el evento de clic a cada tarjeta de la lista
    const cards = container.querySelectorAll(".country-card");
    cards.forEach((card) => {
      card.addEventListener("click", () => {
        const index = card.getAttribute("data-index");
        const selectedCountry = filteredCountries[index];
        
        // Opcional: rellena el buscador con el nombre del país elegido
        searchInput.value =
          selectedCountry.names?.translations?.spa?.common ||
          selectedCountry.names?.common;

        renderCountryDetail(selectedCountry);
      });
    });
  } 
  // 4. Sin coincidencias
  else {
    container.innerHTML = `<p>No se encontraron países con ese nombre.</p>`;
  }
});

const homeBtn = document.querySelector("#home-btn");

homeBtn.addEventListener("click", () => {
  searchInput.value = "";
  container.innerHTML = "";
  searchInput.focus();
});