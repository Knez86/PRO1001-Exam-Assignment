/* ==============================
   1. PRODUCT DATA
============================== */

const products = [
    { id: "oats", name: "Oats", weight: 1, price: 48 },
    { id: "onions", name: "Red onions", weight: 0.5, price: 36 },
    { id: "garlic", name: "Garlic", weight: 0.2, price: 48 },
    { id: "carrots", name: "Carrots", weight: 1, price: 32 },
    { id: "tomatoes", name: "Tomatoes", weight: 0.5, price: 58 },
    { id: "potatoes", name: "Potatoes", weight: 1, price: 29 },
];

const productList = document.querySelector(".products");
const basket = document.querySelector("#basket");
const items = document.querySelector("#items");
const checkout = document.querySelector("#checkout");
const confirmation = document.querySelector("#confirmation");
const notice = document.querySelector("#notice");
let noticeTimer;

/* ==============================
   2. NAVIGATION AND DIALOGS
============================== */

// Native dialogs keep keyboard focus inside and support the Escape key.
document.querySelectorAll("[data-open]").forEach((button) => {
    button.addEventListener("click", () => {
        const current = button.closest("dialog");
        if (current) current.close();
        document.getElementById(button.dataset.open).showModal();
    });
});

document.querySelectorAll(".close").forEach((button) => {
    button.addEventListener("click", () => button.closest("dialog").close());
});

function showNotice(text) {
    clearTimeout(noticeTimer);
    notice.textContent = text;
    noticeTimer = setTimeout(() => {
        notice.textContent = "";
    }, 2800);
}

/* ==============================
   3. PRODUCT CARDS AND CAROUSEL
============================== */

function displayProducts() {
    const heading = productList.classList.contains("carousel") ? "h3" : "h2";
    // Only the fixed product data above is used in this HTML.
    products.forEach((product) => {
        const card = document.createElement("article");
        card.innerHTML = `
<div class="photo">
    <img src="images/${product.id}.webp" alt="" loading="lazy">
    <button aria-label="Add to basket, ${product.name}, ${product.weight} kg">
        Add to basket <span aria-hidden="true">↗</span>
    </button>
</div>
<div class="details">
    <${heading}>${product.name}</${heading}>
    <p>${product.price} kr / kg</p>
</div>
<p class="weight">${product.weight} kg</p>`;
        card.querySelector("button").addEventListener("click", () => {
            if (quantities[product.id] === 99) {
                showNotice("Maximum 99 packs per product.");
                return;
            }
            changeQuantity(product, 1);
            showNotice(product.name + " added to basket");
        });
        productList.append(card);
    });
}

if (productList) displayProducts();

const carousel = document.querySelector(".carousel");
if (carousel) {
    const previous = document.querySelector("#previous");
    const next = document.querySelector("#next");
    function moveCarousel(direction) {
        // The distance between cards includes the gap at the current screen width.
        const step = carousel.children[1].offsetLeft - carousel.children[0].offsetLeft;
        carousel.scrollBy({ left: direction * step });
    }
    function updateControls() {
        previous.disabled = carousel.scrollLeft < 1;
        next.disabled = carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 1;
    }
    previous.addEventListener("click", () => moveCarousel(-1));
    next.addEventListener("click", () => moveCarousel(1));
    carousel.addEventListener("scroll", updateControls);
    window.addEventListener("resize", updateControls);
    updateControls();
}

/* ==============================
   4. SHOPPING BASKET
============================== */

let quantities = {};
try {
    const saved = JSON.parse(localStorage.getItem("fram-basket"));
    products.forEach((product) => {
        const amount = saved?.[product.id];
        if (Number.isInteger(amount) && amount > 0 && amount <= 99) quantities[product.id] = amount;
    });
} catch {
    showNotice("Saved basket unavailable. Starting with an empty basket.");
}

function changeQuantity(product, change) {
    const amount = (quantities[product.id] || 0) + change;
    quantities[product.id] = Math.min(99, amount);
    confirmation.textContent = "";
    saveBasket();
}

function saveBasket() {
    try {
        localStorage.setItem("fram-basket", JSON.stringify(quantities));
    } catch {
        confirmation.textContent = "Storage is unavailable. Changes only last on this page.";
    }
    displayBasket();
}

function displayBasket() {
    items.replaceChildren();
    let count = 0;
    let total = 0;
    products.forEach((product) => {
        const amount = quantities[product.id];
        if (!amount) return;
        count += amount;
        // Convert the price per kilogram to ore per pack before multiplying.
        const cost = Math.round(product.price * product.weight * 100) * amount;
        total += cost;
        const row = document.createElement("li");
        row.innerHTML = `
<span>${product.name} (${product.weight} kg)<br>${(cost / 100).toFixed(2)} kr</span>
<button data-change="-1" aria-label="Remove one pack of ${product.name}">−</button>
<span>${amount}</span>
<button data-change="1" aria-label="Add one pack of ${product.name}">+</button>`;
        row.querySelector("[data-change='1']").disabled = amount === 99;
        row.querySelectorAll("button").forEach((button) => {
            button.addEventListener("click", () => {
                const index = Array.from(items.children).indexOf(row);
                const change = Number(button.dataset.change);
                changeQuantity(product, change);
                // Restore keyboard focus after rebuilding the list.
                const target = items.children[index] || items.lastElementChild;
                if (target) {
                    const sameButton = target.querySelector(`[data-change="${change}"]:enabled`);
                    (sameButton || target.querySelector("button")).focus();
                } else {
                    basket.querySelector(".close").focus();
                }
            });
        });
        items.append(row);
    });
    document.querySelector("#count").textContent = count;
    document.querySelector("#total").textContent = count
        ? `Total for ${count} packs: ${(total / 100).toFixed(2)} kr`
        : "Your basket is empty.";
    checkout.disabled = count === 0;
}
checkout.addEventListener("click", () => {
    quantities = {};
    confirmation.textContent = "Demo order confirmed. No payment or delivery has been arranged.";
    saveBasket();
    basket.querySelector(".close").focus();
});
displayBasket();

/* ==============================
   5. CONTACT AND NEWSLETTER FORMS
============================== */

document.querySelectorAll(".newsletter, #contact-form").forEach((form) => {
    const status = form.querySelector("[role='status']");
    const message = form.querySelector("textarea");
    form.addEventListener("input", () => {
        status.textContent = "";
        if (message) message.setCustomValidity("");
    });
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (message && message.value.trim().length < 10) {
            message.setCustomValidity(
                "Please enter at least 10 characters excluding surrounding spaces.",
            );
            message.reportValidity();
            return;
        }
        status.textContent = message
            ? "Message validated. This demo does not send email."
            : "Details validated. This demo does not create a subscription.";
        form.reset();
    });
});

/* ==============================
   6. LOCAL FAQ CHAT
============================== */

const answers = [
    {
        keywords: ["farm", "supplier", "partner"],
        text: "See Braastad Gaard in Roa on the map below our produce catalogue.",
    },
    {
        keywords: ["return", "container", "reuse", "swap"],
        text: "Leave empty containers outside for collection with your next delivery.",
    },
    {
        keywords: ["deliver", "shipping"],
        text: "FRAM delivers from partner farms to your home. For delivery questions, use Contact us.",
    },
    {
        keywords: ["stock", "product", "produce", "price", "order"],
        text: "Open Products to see the price per kilogram and the weight of each pack. Select Add to basket to choose a pack.",
    },
];
const messages = document.querySelector("#messages");
const message = document.querySelector("#message");
document.querySelector("#question").addEventListener("submit", (event) => {
    event.preventDefault();
    const question = message.value.trim();
    if (!question) return;
    const response = answers.find((answer) =>
        answer.keywords.some((word) => question.toLowerCase().includes(word)),
    );
    const userText = document.createElement("p");
    userText.className = "user";
    userText.textContent = question;
    const reply = document.createElement("p");
    reply.textContent = response
        ? response.text
        : "I couldn't match that question. Try farms, delivery, produce or returns, or use Contact us.";
    messages.append(userText, reply);
    messages.scrollTop = messages.scrollHeight;
    message.value = "";
    message.focus();
});

/* ==============================
   7. KARTVERKET AND OPENSTREETMAP
============================== */

const mapContainer = document.querySelector("#map");
const mapStatus = document.querySelector("#map-status");
const retry = document.querySelector("#retry");
let map;

function mapError() {
    mapStatus.textContent = "The farm map could not load. Use the address above or try again.";
    retry.hidden = false;
}

async function loadMap() {
    retry.hidden = true;
    mapStatus.textContent = "Loading farm map…";
    if (map) {
        map.remove();
        map = null;
    }
    // Only the fixed farm address is sent to Kartverket.
    const url = "https://ws.geonorge.no/adresser/v1/sok?sok=Oppdalslinna%20242%20Roa";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error("Address lookup failed");
        const data = await response.json();
        const point = data.adresser[0]?.representasjonspunkt;
        if (!Number.isFinite(point?.lat) || !Number.isFinite(point?.lon))
            throw new Error("Missing coordinates");
        const position = [point.lat, point.lon];
        map = L.map(mapContainer, { scrollWheelZoom: false, zoomControl: false }).setView(position, 13);
        L.control.zoom({ position: "bottomright" }).addTo(map);
        const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        });
        // Tile downloads are separate from the address request.
        const tileTimeout = setTimeout(mapError, 12000);
        tiles.on("tileerror", mapError);
        tiles.once("load", () => {
            clearTimeout(tileTimeout);
            if (retry.hidden) mapStatus.textContent = "Farm location found for Braastad Gaard.";
        });
        map.once("unload", () => {
            clearTimeout(tileTimeout);
            tiles.off("tileerror", mapError);
        });
        tiles.addTo(map);
        const icon = L.divIcon({ className: "pin", iconSize: [22, 22] });
        L.marker(position, { icon, title: "Braastad Gaard", keyboard: false, interactive: false }).addTo(
            map,
        );
    } catch {
        mapError();
    } finally {
        clearTimeout(timeout);
    }
}

if (mapContainer) {
    retry.addEventListener("click", loadMap);
    loadMap();
}
