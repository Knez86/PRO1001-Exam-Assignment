# FRAM – Sustainable Food Delivery

FRAM is a demo webshop for ordering groceries from local farms in Norway. I chose Option 1 for my Frontend Essentials exam (PRO1001) and built the three pages using HTML, CSS and JavaScript based on the [provided Figma design](https://www.figma.com/community/file/1651492990588714058).

## How to run the website

1. Download and extract the ZIP from GitHub or clone the repository using this URL:

git clone https://github.com/Knez86/PRO1001-Exam-Assignment.git

2. Open the project folder in VS Code and install the Live Server extension if needed.
3. Right-click `index.html` and select **Open with Live Server**.

The website runs in the browser. The farm map needs an internet connection. No API key is required.

## Using FRAM

- Browse popular produce on the homepage or select **Products** in the menu to see all six items.
- Add a pack to the basket and click the item count in the header to change quantities or try the demo checkout.
- Check the farm location on the Produce page.
- Ask the automated chat about delivery or use the contact form. Each page also has a newsletter form.

Prices are listed per kilogram. For example, one 0.5 kg pack of red onions costs 18 kr at 36 kr per kilogram. The basket saves quantities in `localStorage` so they stay available when you change pages or refresh.

## Development and testing

I started with the images and fonts, built each HTML page, then added shared styles and JavaScript. I used one product list in JavaScript for both the homepage carousel and the catalog.

When comparing the website with Figma, I noticed a large empty space beside the carousel on wide screens. I adjusted the CSS Grid layout so three cards share the available width. I also resized the browser to check how the sections stacked on smaller screens.

Testing the forms showed that `type="email"` accepted `ivan@test`. I added an HTML pattern to all four email fields to require a dot in the domain. You can test this with `ivan@test` and `ivan@test.no`. Only the second should pass.

## Farm map and privacy

JavaScript uses `fetch` and `async/await` to look up the farm’s address through [Kartverket](https://www.kartverket.no/api-og-data/eiendomsdata/brukarrettleiing-adresse-api). [Leaflet](https://leafletjs.com/) uses the coordinates to show the farm on an [OpenStreetMap](https://www.openstreetmap.org/copyright) map.

Opening the HTML file directly caused a 403 error on the map during testing. Live Server solved it. If the address lookup fails, the written address stays visible and a **Retry map** button appears.

The lookup uses the farm’s address. The website never asks for your GPS location or sends form entries to the map services. These services can still receive your IP address. The first address match may be inaccurate, especially where rural address data is incomplete.

## Limitations and future improvements

Checkout, contact and newsletter forms are demos. No orders, messages or subscriptions are sent. The chat uses predefined answers. I would like to test the site with more users and verify the map location with the farm before using it for real deliveries.

## Resources and acknowledgments

- [MDN – Form validation](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation) and [Using Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/)
- Image credits are in `images/credits.txt`. Font and Leaflet licenses are in `fonts/` and `vendor/`.
- I used ChatGPT to help me refine the code, troubleshoot issues, run browser checks, review and improve clarity of my written English.
