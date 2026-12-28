const API = "";
const TOKEN_KEY = "autohub_admin_token";

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatPrice(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "Price on request";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(number);
}

function placeholderDataUri(label = "AutoHub") {
  const text = escapeHtml(label).replaceAll("&quot;", "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="800" height="500" fill="#edf2f7"/><path d="M120 330h560l-55-105H285z" fill="#9fb2c8"/><circle cx="260" cy="355" r="55" fill="#102d54"/><circle cx="540" cy="355" r="55" fill="#102d54"/><text x="400" y="420" text-anchor="middle" fill="#68748a" font-family="Arial" font-size="28">${text}</text></svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

async function apiFetch(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", "Bearer " + token);
  }
  const response = await fetch(API + path, { ...options, headers });
  if (response.status === 401 || response.status === 403) {
    if (token && document.body.dataset.page === "admin") {
      sessionStorage.removeItem(TOKEN_KEY);
      window.location.href = "/admin-login.html";
    }
  }
  if (response.status === 204) return null;
  const text = await response.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = { message: text }; }
  }
  if (!response.ok) {
    throw new Error(data?.message || "The request could not be completed.");
  }
  return data;
}

function applyImageFallback(image, label) {
  image.onerror = null;
  image.src = placeholderDataUri(label);
}

function cityNames(car) {
  return car.cities?.map(city => city.cityName).filter(Boolean) || [];
}

document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  if (page === "home") initHome();
  if (page === "details") initDetails();
  if (page === "login") initLogin();
  if (page === "admin") initAdmin();
});

async function initHome() {
  const grid = document.getElementById("carGrid");
  const searchInput = document.getElementById("searchInput");
  const cityFilter = document.getElementById("cityFilter");
  const clearFiltersButton = document.getElementById("clearFilters");
  const resultsSummary = document.getElementById("catalogResults");
  const navToggle = document.getElementById("navToggle");
  const navActions = document.getElementById("primaryNavigation");
  let allCars = [];

  if (navToggle && navActions) {
    navToggle.addEventListener("click", () => {
      const isOpen = navActions.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });
    navActions.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navActions.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open navigation");
      });
    });
  }

  grid.innerHTML = '<div class="loading">Loading cars...</div>';

  try {
    const cities = await apiFetch("/api/cities");
    cityFilter.innerHTML = '<option value="">All Cities</option>' +
      cities.map(city => `<option value="${city.id}">${escapeHtml(city.cityName)}, ${escapeHtml(city.state)}</option>`).join("");
  } catch (error) {
    cityFilter.insertAdjacentHTML("afterend", '<div class="form-message error">Cities could not be loaded.</div>');
  }

  async function loadCars() {
    grid.innerHTML = '<div class="loading">Loading cars...</div>';
    grid.setAttribute("aria-busy", "true");
    const cityId = cityFilter.value;
    try {
      allCars = await apiFetch(cityId ? `/api/cars/city/${encodeURIComponent(cityId)}` : "/api/cars");
      renderCars();
    } catch (error) {
      grid.innerHTML = `<div class="error-state">${escapeHtml(error.message)}</div>`;
      grid.setAttribute("aria-busy", "false");
      if (resultsSummary) resultsSummary.textContent = "The inventory could not be loaded.";
    }
  }

  function renderCars() {
    const query = searchInput.value.trim().toLowerCase();
    const cars = allCars.filter(car =>
      !query ||
      car.name?.toLowerCase().includes(query) ||
      car.brand?.toLowerCase().includes(query)
    );

    if (!cars.length) {
      grid.innerHTML = '<div class="empty-state">No cars match your search. Try another name, brand or city.</div>';
      grid.setAttribute("aria-busy", "false");
      if (resultsSummary) resultsSummary.textContent = "No vehicles match the current filters.";
      return;
    }

    grid.innerHTML = cars.map(car => {
      const names = cityNames(car);
      const image = car.imageUrl || placeholderDataUri(car.name);
      return `<article class="car-card">
        <div class="car-card-image">
          <img src="${escapeHtml(image)}" alt="${escapeHtml(car.name)}" loading="lazy" onerror="applyImageFallback(this, '${escapeHtml(car.name).replaceAll("'", "\\'")}')">
          <span class="stock-badge ${car.stock <= 0 ? "out" : ""}">${car.stock > 0 ? car.stock + " in stock" : "Out of stock"}</span>
        </div>
        <div class="car-card-body">
          <div class="car-brand">${escapeHtml(car.brand)}</div>
          <h3>${escapeHtml(car.name)}</h3>
          <div class="car-price">${formatPrice(car.price)}</div>
          <div class="city-tags">${names.length ? names.map(name => `<span class="city-tag">${escapeHtml(name)}</span>`).join("") : '<span class="city-tag">Availability pending</span>'}</div>
          <div class="card-actions">
            <a class="button button-small button-outline" href="/car-details.html?id=${encodeURIComponent(car.id)}">View details</a>
            ${car.companyUrl ? `<a class="text-link" href="${escapeHtml(car.companyUrl)}" target="_blank" rel="noopener noreferrer">Company site</a>` : ""}
          </div>
        </div>
      </article>`;
    }).join("");
    grid.setAttribute("aria-busy", "false");
    if (resultsSummary) {
      resultsSummary.textContent = `${cars.length} ${cars.length === 1 ? "vehicle" : "vehicles"} found`;
    }
  }

  searchInput.addEventListener("input", renderCars);
  cityFilter.addEventListener("change", loadCars);
  clearFiltersButton.addEventListener("click", async () => {
    const cityFilterChanged = Boolean(cityFilter.value);
    searchInput.value = "";
    cityFilter.value = "";
    if (cityFilterChanged) await loadCars();
    else renderCars();
    searchInput.focus();
  });
  await loadCars();
}

async function initDetails() {
  const container = document.getElementById("carDetails");
  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) {
    container.innerHTML = '<div class="error-state">No car ID was provided. Return to the car collection to continue.</div>';
    container.setAttribute("aria-busy", "false");
    return;
  }
  container.innerHTML = '<div class="loading">Loading car details...</div>';
  try {
    const car = await apiFetch(`/api/cars/${encodeURIComponent(id)}`);
    const names = cityNames(car);
    const image = car.imageUrl || placeholderDataUri(car.name);
    container.innerHTML = `<article class="details-layout">
      <div class="details-image">
        <img src="${escapeHtml(image)}" alt="${escapeHtml(car.name)}" onerror="applyImageFallback(this, '${escapeHtml(car.name).replaceAll("'", "\\'")}')">
      </div>
      <div class="details-content">
        <p class="eyebrow">${escapeHtml(car.brand)}</p>
        <h1>${escapeHtml(car.name)}</h1>
        <div class="car-price">${formatPrice(car.price)}</div>
        <p class="details-description">${escapeHtml(car.description || "No description has been provided for this vehicle.")}</p>
        <div class="details-meta">
          <div><span>Stock availability</span><strong>${car.stock > 0 ? `${car.stock} in stock` : "Out of stock"}</strong></div>
          <div><span>Available cities</span><strong>${names.length ? names.map(escapeHtml).join(", ") : "Availability pending"}</strong></div>
        </div>
        <div class="details-actions">
          <a class="button button-outline" href="/index.html#cars">Back to cars</a>
          ${car.companyUrl ? `<a class="button button-primary" href="${escapeHtml(car.companyUrl)}" target="_blank" rel="noopener noreferrer">Visit company website</a>` : ""}
        </div>
      </div>
    </article>`;
    container.setAttribute("aria-busy", "false");
  } catch (error) {
    container.innerHTML = `<div class="error-state">Car details could not be loaded: ${escapeHtml(error.message)}</div>`;
    container.setAttribute("aria-busy", "false");
  }
}

function initLogin() {
  if (sessionStorage.getItem(TOKEN_KEY)) {
    window.location.href = "/admin-dashboard.html";
    return;
  }
  const form = document.getElementById("loginForm");
  const toggle = document.getElementById("togglePassword");
  const password = document.getElementById("password");
  const errorBox = document.getElementById("loginError");
  const button = document.getElementById("loginButton");

  toggle.addEventListener("click", () => {
    const show = password.type === "password";
    password.type = show ? "text" : "password";
    toggle.textContent = show ? "Hide" : "Show";
    toggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    errorBox.textContent = "";
    const username = document.getElementById("username").value.trim();
    if (!username || !password.value) {
      errorBox.textContent = "Enter both username and password.";
      return;
    }
    button.disabled = true;
    button.textContent = "Logging in...";
    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password: password.value })
      });
      sessionStorage.setItem(TOKEN_KEY, data.token);
      window.location.href = "/admin-dashboard.html";
    } catch (error) {
      errorBox.textContent = error.message || "Invalid username or password.";
    } finally {
      button.disabled = false;
      button.textContent = "Log in";
    }
  });
}

async function initAdmin() {
  if (!sessionStorage.getItem(TOKEN_KEY)) {
    window.location.href = "/admin-login.html";
    return;
  }

  const inventoryBody = document.getElementById("inventoryBody");
  const carForm = document.getElementById("carForm");
  const cityForm = document.getElementById("cityForm");
  const imageFile = document.getElementById("carImageFile");
  const imageUrl = document.getElementById("carImageUrl");
  const imagePreview = document.getElementById("imagePreview");
  const cityDropdownButton = document.getElementById("carCityDropdownButton");
  const cityOptions = document.getElementById("carCityOptions");
  const cityCheckboxList = document.getElementById("carCityCheckboxList");
  const citySearch = document.getElementById("carCitySearch");
  const selectedCityTags = document.getElementById("selectedCarCities");
  const dashboardMessage = document.getElementById("dashboardMessage");
  const saveCarButton = document.getElementById("saveCarButton");
  const sidebar = document.querySelector(".sidebar");
  const sidebarToggle = document.getElementById("sidebarToggle");
  const adminNav = document.getElementById("adminNav");
  let cars = [];
  let cities = [];
  let previewObjectUrl = "";

  function releaseImagePreviewUrl() {
    if (!previewObjectUrl) return;
    URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = "";
  }

  function showDashboardMessage(text, type = "") {
    dashboardMessage.textContent = text;
    dashboardMessage.className = `dashboard-message${type ? ` ${type}` : ""}`;
  }

  function closeSidebarMenu() {
    sidebar.classList.remove("nav-open");
    sidebarToggle.setAttribute("aria-expanded", "false");
    sidebarToggle.setAttribute("aria-label", "Open dashboard navigation");
  }

  sidebarToggle.addEventListener("click", () => {
    const isOpen = sidebar.classList.toggle("nav-open");
    sidebarToggle.setAttribute("aria-expanded", String(isOpen));
    sidebarToggle.setAttribute("aria-label", isOpen ? "Close dashboard navigation" : "Open dashboard navigation");
  });
  adminNav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeSidebarMenu));

  document.getElementById("logoutButton").addEventListener("click", () => {
    sessionStorage.removeItem(TOKEN_KEY);
    window.location.href = "/admin-login.html";
  });

  async function loadData() {
    try {
      [cars, cities] = await Promise.all([
        apiFetch("/api/cars"),
        apiFetch("/api/cities")
      ]);
      renderDashboard();
      return true;
    } catch (error) {
      if (!sessionStorage.getItem(TOKEN_KEY)) {
        window.location.href = "/admin-login.html";
      } else {
        document.getElementById("carFormMessage").textContent = error.message;
        document.getElementById("carFormMessage").className = "span-two form-message error";
        showDashboardMessage(error.message, "error");
      }
      return false;
    }
  }

  function applyCitySearchFilter() {
    const query = citySearch.value.trim().toLowerCase();
    cityCheckboxList.querySelectorAll(".city-option").forEach(option => {
      option.hidden = !option.dataset.citySearch.includes(query);
    });
  }

  function renderDashboard() {
    const selectedCityIds = new Set(getSelectedCityIds().map(String));
    const availableUnits = cars.reduce((total, car) => total + Math.max(0, Number(car.stock) || 0), 0);
    const stockedCars = cars.filter(car => Number(car.stock) > 0).length;
    document.getElementById("totalCars").textContent = cars.length;
    document.getElementById("totalCities").textContent = cities.length;
    document.getElementById("availableStock").textContent = availableUnits;
    document.getElementById("outOfStock").textContent = cars.filter(car => Number(car.stock) <= 0).length;
    document.getElementById("inventorySummary").textContent =
      `${stockedCars} of ${cars.length} ${cars.length === 1 ? "vehicle has" : "vehicles have"} stock available.`;

    inventoryBody.innerHTML = cars.map(car => {
      const image = car.imageUrl || placeholderDataUri(car.name);
      const names = cityNames(car);
      const cityTags = names.length
        ? `${names.slice(0, 3).map(name => `<span class="city-tag">${escapeHtml(name)}</span>`).join("")}${names.length > 3 ? `<span class="city-tag">+${names.length - 3}</span>` : ""}`
        : '<span class="city-tag">Not assigned</span>';
      return `<tr>
        <td><div class="table-car"><img src="${escapeHtml(image)}" alt="" onerror="applyImageFallback(this, '${escapeHtml(car.name).replaceAll("'", "\\'")}')"><span>${escapeHtml(car.name)}</span></div></td>
        <td>${escapeHtml(car.brand)}</td>
        <td>${formatPrice(car.price)}</td>
        <td><span class="stock-value ${car.stock <= 0 ? "out" : ""}">${car.stock > 0 ? `${car.stock} in stock` : "Out of stock"}</span></td>
        <td><div class="table-city-tags">${cityTags}</div></td>
        <td><div class="table-actions">
          <button class="small-action" type="button" data-edit="${car.id}">Edit</button>
          <button class="small-action" type="button" data-assign="${car.id}" aria-label="Assign cities to ${escapeHtml(car.name)}">Cities</button>
          <button class="small-action danger" type="button" data-delete="${car.id}">Delete</button>
        </div></td>
      </tr>`;
    }).join("") || '<tr><td colspan="6"><div class="empty-state">No cars have been added yet. Add a vehicle to start your inventory.</div></td></tr>';

    cityCheckboxList.innerHTML = cities.map(city =>
      `<label class="city-option" data-city-search="${escapeHtml(`${city.cityName} ${city.state}`.toLowerCase())}">
        <input type="checkbox" value="${city.id}" aria-label="${escapeHtml(city.cityName)}, ${escapeHtml(city.state)}">
        <span>${escapeHtml(city.cityName)}, ${escapeHtml(city.state)}</span>
      </label>`
    ).join("") || '<span class="city-options-empty">No cities available.</span>';
    cityCheckboxList.querySelectorAll('input[type="checkbox"]').forEach(option => {
      option.checked = selectedCityIds.has(option.value);
    });
    applyCitySearchFilter();
    renderSelectedCities();
    document.getElementById("cityList").innerHTML = cities.map(city =>
      `<span class="city-chip">${escapeHtml(city.cityName)} - ${escapeHtml(city.state)}</span>`
    ).join("") || '<span class="city-chip">No cities yet</span>';

    inventoryBody.querySelectorAll("[data-edit]").forEach(button => {
      button.addEventListener("click", () => startEdit(cars.find(car => car.id === Number(button.dataset.edit))));
    });
    inventoryBody.querySelectorAll("[data-assign]").forEach(button => {
      button.addEventListener("click", () => startEdit(cars.find(car => car.id === Number(button.dataset.assign)), true));
    });
    inventoryBody.querySelectorAll("[data-delete]").forEach(button => {
      button.addEventListener("click", () => deleteCar(Number(button.dataset.delete)));
    });
  }

  function startEdit(car, openCitySelector = false) {
    if (!car) return;
    document.getElementById("carFormTitle").textContent = "Edit car";
    document.getElementById("carId").value = car.id;
    document.getElementById("carName").value = car.name || "";
    document.getElementById("carBrand").value = car.brand || "";
    document.getElementById("carPrice").value = car.price ?? "";
    document.getElementById("carStock").value = car.stock ?? 0;
    document.getElementById("carDescription").value = car.description || "";
    document.getElementById("carCompanyUrl").value = car.companyUrl || "";
    imageUrl.value = car.imageUrl || "";
    imageFile.value = "";
    releaseImagePreviewUrl();
    citySearch.value = "";
    applyCitySearchFilter();
    if (car.imageUrl) {
      imagePreview.src = car.imageUrl;
      imagePreview.className = "image-preview visible";
    } else {
      imagePreview.removeAttribute("src");
      imagePreview.className = "image-preview";
    }
    const selectedIds = new Set((car.cities || []).map(city => String(city.id)));
    cityCheckboxList.querySelectorAll('input[type="checkbox"]').forEach(option => {
      option.checked = selectedIds.has(option.value);
    });
    renderSelectedCities();
    document.getElementById("cancelEditButton").hidden = false;
    document.getElementById("car-form").scrollIntoView();
    if (openCitySelector) {
      cityOptions.hidden = false;
      cityDropdownButton.setAttribute("aria-expanded", "true");
      citySearch.focus();
    }
  }

  function getSelectedCityIds() {
    return [...cityCheckboxList.querySelectorAll('input[type="checkbox"]:checked')]
      .map(option => Number(option.value));
  }

  function renderSelectedCities() {
    const selectedIds = new Set(getSelectedCityIds().map(String));
    const selectedCities = cities.filter(city => selectedIds.has(String(city.id)));
    cityDropdownButton.textContent = selectedCities.length
      ? `${selectedCities.length} ${selectedCities.length === 1 ? "city" : "cities"} selected`
      : "Select cities";
    selectedCityTags.innerHTML = selectedCities.map(city =>
      `<span class="selected-city-tag">
        ${escapeHtml(city.cityName)}
        <button type="button" data-remove-city="${city.id}" aria-label="Remove ${escapeHtml(city.cityName)}">&times;</button>
      </span>`
    ).join("");
  }

  function resetCarForm() {
    carForm.reset();
    releaseImagePreviewUrl();
    cityCheckboxList.querySelectorAll('input[type="checkbox"]').forEach(option => {
      option.checked = false;
    });
    citySearch.value = "";
    applyCitySearchFilter();
    renderSelectedCities();
    cityOptions.hidden = true;
    cityDropdownButton.setAttribute("aria-expanded", "false");
    document.getElementById("carId").value = "";
    document.getElementById("carFormTitle").textContent = "Add car";
    document.getElementById("cancelEditButton").hidden = true;
    document.getElementById("carFormMessage").textContent = "";
    document.getElementById("carFormMessage").className = "span-two form-message";
    imageUrl.value = "";
    imagePreview.removeAttribute("src");
    imagePreview.className = "image-preview";
  }

  cityDropdownButton.addEventListener("click", () => {
    const isExpanded = cityDropdownButton.getAttribute("aria-expanded") === "true";
    cityDropdownButton.setAttribute("aria-expanded", String(!isExpanded));
    cityOptions.hidden = isExpanded;
    if (!isExpanded) citySearch.focus();
  });

  citySearch.addEventListener("input", applyCitySearchFilter);
  cityCheckboxList.addEventListener("change", renderSelectedCities);
  selectedCityTags.addEventListener("click", event => {
    const removeButton = event.target.closest("[data-remove-city]");
    if (!removeButton) return;
    const checkbox = [...cityCheckboxList.querySelectorAll('input[type="checkbox"]')]
      .find(option => option.value === removeButton.dataset.removeCity);
    if (checkbox) {
      checkbox.checked = false;
      renderSelectedCities();
    }
  });

  document.addEventListener("click", event => {
    if (!event.target.closest(".city-selector") && !event.target.closest("[data-assign]")) {
      cityOptions.hidden = true;
      cityDropdownButton.setAttribute("aria-expanded", "false");
    }
    if (!event.target.closest(".sidebar")) closeSidebarMenu();
  });

  cityDropdownButton.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      cityOptions.hidden = true;
      cityDropdownButton.setAttribute("aria-expanded", "false");
    }
  });
  cityOptions.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      cityOptions.hidden = true;
      cityDropdownButton.setAttribute("aria-expanded", "false");
      cityDropdownButton.focus();
    }
  });

  async function deleteCar(id) {
    const car = cars.find(item => item.id === id);
    if (!window.confirm(`Delete ${car?.name || "this car"}? This cannot be undone.`)) return;
    try {
      await apiFetch(`/api/cars/${id}`, { method: "DELETE" });
      if (await loadData()) showDashboardMessage("Vehicle deleted successfully.", "success");
    } catch (error) {
      showDashboardMessage(error.message, "error");
    }
  }

  imageFile.addEventListener("change", async () => {
    const file = imageFile.files[0];
    if (!file) return;
    const message = document.getElementById("carFormMessage");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      message.textContent = "Use a JPG, PNG or WebP image.";
      message.className = "span-two form-message error";
      imageFile.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      message.textContent = "The image must be 5 MB or smaller.";
      message.className = "span-two form-message error";
      imageFile.value = "";
      return;
    }
    releaseImagePreviewUrl();
    const previewUrl = URL.createObjectURL(file);
    previewObjectUrl = previewUrl;
    imagePreview.src = previewUrl;
    imagePreview.className = "image-preview visible";
    message.textContent = "Image preview ready. Uploading image...";
    message.className = "span-two form-message is-loading";
    const formData = new FormData();
    formData.append("file", file);
    imageFile.disabled = true;
    saveCarButton.disabled = true;
    try {
      const result = await apiFetch("/api/upload/image", { method: "POST", body: formData });
      imageUrl.value = result.secureUrl;
      imagePreview.src = result.secureUrl;
      releaseImagePreviewUrl();
      message.textContent = "Image uploaded and ready to save.";
      message.className = "span-two form-message success";
    } catch (error) {
      message.textContent = error.message;
      message.className = "span-two form-message error";
    } finally {
      imageFile.disabled = false;
      saveCarButton.disabled = false;
    }
  });

  carForm.addEventListener("submit", async event => {
    event.preventDefault();
    const message = document.getElementById("carFormMessage");
    message.className = "span-two form-message";
    const carId = document.getElementById("carId").value;
    const price = Number(document.getElementById("carPrice").value);
    const stock = Number(document.getElementById("carStock").value);
    if (!document.getElementById("carName").value.trim() ||
        !document.getElementById("carBrand").value.trim() ||
        !Number.isFinite(price) || price < 0 ||
        !Number.isInteger(stock) || stock < 0) {
      message.textContent = "Complete the required fields with valid values.";
      message.className = "span-two form-message error";
      return;
    }

    const selectedCities = getSelectedCityIds();
    if (!selectedCities.length) {
      message.textContent = "Select at least one city for this car.";
      message.className = "span-two form-message error";
      return;
    }
    const payload = {
      name: document.getElementById("carName").value.trim(),
      brand: document.getElementById("carBrand").value.trim(),
      price,
      stock,
      description: document.getElementById("carDescription").value.trim(),
      companyUrl: document.getElementById("carCompanyUrl").value.trim(),
      imageUrl: imageUrl.value.trim()
    };

    saveCarButton.disabled = true;
    message.textContent = carId ? "Updating car..." : "Saving car...";
    message.className = "span-two form-message is-loading";
    try {
      let savedCar;
      if (carId) {
        savedCar = await apiFetch(`/api/cars/${carId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } else {
        savedCar = await apiFetch("/api/cars", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }

      await apiFetch(`/api/cars/${savedCar.id}/cities`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(selectedCities)
      });
      resetCarForm();
      message.textContent = carId ? "Car updated successfully." : "Car added successfully.";
      message.className = "span-two form-message success";
      await loadData();
    } catch (error) {
      message.textContent = error.message;
      message.className = "span-two form-message error";
    } finally {
      saveCarButton.disabled = false;
    }
  });

  document.getElementById("cancelEditButton").addEventListener("click", resetCarForm);

  cityForm.addEventListener("submit", async event => {
    event.preventDefault();
    const message = document.getElementById("cityMessage");
    const cityName = document.getElementById("cityName").value.trim();
    const state = document.getElementById("cityState").value.trim();
    if (!cityName || !state) {
      message.textContent = "Enter both city name and state.";
      message.className = "form-message error";
      return;
    }
    const normalizedCityName = cityName.toLocaleLowerCase();
    const normalizedState = state.toLocaleLowerCase();
    if (cities.some(city =>
      city.cityName.trim().toLocaleLowerCase() === normalizedCityName &&
      city.state.trim().toLocaleLowerCase() === normalizedState
    )) {
      message.textContent = "That city and state are already in the list.";
      message.className = "form-message error";
      return;
    }
    try {
      await apiFetch("/api/cities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cityName, state })
      });
      cityForm.reset();
      message.textContent = "City added successfully.";
      message.className = "form-message success";
      await loadData();
    } catch (error) {
      message.textContent = error.message;
      message.className = "form-message error";
    }
  });

  await loadData();
}
