const cars = [
  { id: 1, brand: "Toyota", model: "Camry", price: 24500, image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=800&q=80" },
  { id: 2, brand: "Toyota", model: "Corolla", price: 18200, image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80" },
  { id: 3, brand: "Honda", model: "Civic", price: 21500, image: "https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&w=800&q=80" },
  { id: 4, brand: "Honda", model: "Accord", price: 27500, image: "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=800&q=80" },
  { id: 5, brand: "BMW", model: "X5", price: 52000, image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80" },
  { id: 6, brand: "BMW", model: "320i", price: 33000, image: "https://images.unsplash.com/photo-1523983388277-336a66bf9bcd?auto=format&fit=crop&w=800&q=80" }
];

const carList = document.getElementById("carList");
const resultCount = document.getElementById("resultCount");

function renderCars(list) {
  carList.innerHTML = list.map(car => `
    <article class="card">
      <img src="${car.image}" alt="${car.brand} ${car.model}" />
      <div class="card-body">
        <h3>${car.brand} ${car.model}</h3>
        <p class="price">$${car.price.toLocaleString()}</p>
        <button onclick="selectLeadCar('${car.brand} ${car.model}')" class="secondary">I'm interested</button>
      </div>
    </article>
  `).join("");

  // BUG: count always uses original car list, not filtered list.
  resultCount.textContent = `Showing ${cars.length} cars`;
}

function selectLeadCar(name) {
  document.getElementById("leadCar").value = name;
  window.location.hash = "lead";
}

renderCars(cars);

document.getElementById("applyFilters").addEventListener("click", () => {
  const brand = document.getElementById("brandFilter").value;
  const minPrice = Number(document.getElementById("minPrice").value || 0);
  const maxPrice = Number(document.getElementById("maxPrice").value || 9999999);

  // BUG: no validation when minPrice is greater than maxPrice.
  const filtered = cars.filter(car => {
    const brandOk = brand ? car.brand === brand : true;
    const priceOk = car.price >= minPrice && car.price <= maxPrice;
    return brandOk && priceOk;
  });

  renderCars(filtered);
});

document.getElementById("resetFilters").addEventListener("click", () => {
  document.getElementById("brandFilter").value = "";
  document.getElementById("minPrice").value = "";
  // BUG: max price is not reset.
  renderCars(cars);
});

const leads = [];

document.getElementById("leadForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("leadName").value;
  const phone = document.getElementById("leadPhone").value;
  const car = document.getElementById("leadCar").value;
  const message = document.getElementById("leadMessage").value;
  const status = document.getElementById("leadStatus");

  status.classList.remove("error");
  status.textContent = "";

  // BUG: whitespace-only name passes.
  if (!name) {
    status.classList.add("error");
    status.textContent = "Name is required.";
    return;
  }

  // BUG: accepts letters and special characters because it only checks length.
  if (phone.length < 8) {
    status.classList.add("error");
    status.textContent = "Phone must be at least 8 digits.";
    return;
  }

  if (!car) {
    status.classList.add("error");
    status.textContent = "Please select a car.";
    return;
  }

  // BUG: button is not disabled during submit, allowing duplicate leads with fast double click.
  status.textContent = "Submitting...";

  setTimeout(() => {
    leads.push({ name, phone, car, message, createdAt: new Date().toLocaleTimeString() });
    status.textContent = "Lead submitted successfully.";
    renderLeads();
    // BUG: form is not cleared after successful submission.
  }, 700);
});

function renderLeads() {
  document.getElementById("leadPreview").innerHTML = leads.map(lead => `
    <li><strong>${lead.name}</strong> interested in ${lead.car} — ${lead.phone}</li>
  `).join("");
}

document.getElementById("listingForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const brand = document.getElementById("listingBrand").value;
  const model = document.getElementById("listingModel").value;
  const year = Number(document.getElementById("listingYear").value);
  const price = Number(document.getElementById("listingPrice").value);
  const mileage = Number(document.getElementById("listingMileage").value);
  const image = document.getElementById("listingImage").files[0];
  const status = document.getElementById("listingStatus");

  status.classList.remove("error");

  if (!brand || !model) {
    status.classList.add("error");
    status.textContent = "Brand and model are required.";
    return;
  }

  // BUG: future year is allowed.
  // BUG: zero/negative price is allowed.
  // BUG: negative mileage is allowed.
  // BUG: image is not actually required even though UI says required.

  status.textContent = `Listing created: ${brand} ${model} (${year})`;
});

document.getElementById("adminForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const email = document.getElementById("adminEmail").value;
  const password = document.getElementById("adminPassword").value;
  const adminStatus = document.getElementById("adminStatus");
  const adminPanel = document.getElementById("adminPanel");

  // BUG: any email ending with @example.com is allowed with any password.
  if (email.endsWith("@example.com")) {
    adminStatus.classList.remove("error");
    adminStatus.textContent = "Logged in successfully.";
    adminPanel.classList.remove("hidden");
  } else {
    adminStatus.classList.add("error");
    adminStatus.textContent = "Invalid admin credentials.";
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  document.getElementById("adminStatus").textContent = "Logged out.";
  // BUG: admin panel remains visible after logout.
});
