# BuyLokal

BuyLokal is a Web 1 final project: a simple website that connects small-scale farmers in Mindanao with local buyers. Farmers post a harvest with an asking price, buyers browse and compare crops, and inquiries are saved in the browser. It uses plain HTML, CSS and JavaScript only — no frameworks, libraries, build tools or server.

## What it does

- Public homepage with how it works, featured crops and sign-up links.
- Farmer accounts: add/edit listings, upload a small crop photo, change status, receive inquiries, see notifications.
- Buyer accounts: browse/search/filter/sort crops, save favorites, send inquiries, see accepted or declined notifications.
- Rule-based “AI” suggestions (price check with Low/Fair/High label, best deals today, description and message helpers). These use BuyLokal listings only.
- Rice varieties (white, brown, glutinous) with labeled demo listings and exact-variety price checks.
- Local JPG crop photos in `images/`; an uploaded farmer photo always appears first, and unknown crops use `leaf.jpg`.
- Pickup address, schedule and optional coordinates, with no-key Google Maps buttons and an embedded map on crop details.
- Buyer background on inquiries: buyer type, business, usual quantity, crop history, live message preview and a farmer-side buyer card.
- Farmer inbox status tabs, offer-versus-asking-price notes, clearer inquiry cards and empty states; accepting reveals the farmer's phone number.
- Farmer and buyer clean-up: hide finished inquiries with a separate Delete button or Clear finished, and delete, mark or clear alerts on the Alerts page. Each user's hidden items stay private, and “Reset demo data” restores demo inquiries and alerts.
- Farmer listing summary and status tabs, plus Market View with public price comparison, a CSS range chart, a suggested range and quick price edits.
- Clickable compare-price and Market View rows open the matching crop details; the row you are viewing stays marked and is not a link.
- Demo forgot-password page, guest browsing and a reset button.

## File structure

```
BuyLokal/
  index.html          the app page (hash routes such as #/browse and #/login)
  about.html          About page (article, aside, list, figures)
  how-it-works.html   How It Works page (two ordered lists and a table)
  contact.html        Contact page (form checked by js/contact.js)
  css/
    styles.css        one shared stylesheet for every page
  js/
    data.js           constants, localStorage helpers, demo data
    ai-helpers.js     rule-based suggestion functions (no API key)
    views.js          one function per app page; returns HTML strings
    messages.js       chat for accepted inquiries (localStorage)
    app.js            hash routing, page shell, toasts, event listeners
    contact.js        contact form check for contact.html
  images/             local JPG crop photos (old SVG files kept as backups)
  README.md
```

`index.html` loads the scripts in this order: `js/data.js`, `js/ai-helpers.js`, `js/views.js`, `js/messages.js`, `js/app.js`. The three extra pages share `css/styles.css` and link to each other and to the app.

## How to run

1. Keep all files in one folder.
2. Open `index.html` (or any of the pages) in a modern browser (double-click it), or serve the folder with a simple local server such as `python -m http.server` and visit the shown address.
3. Use a demo account or “Continue as guest”:
   - Buyer: `zirk@gmail.com.com` / `demo123`
   - Farmer: `maria@example.com` / `demo123`
   - Other demo accounts: `Gyow@example.com`, `jay@example.com`, `jose@example.com` — password `demo123`.
4. Data is stored under `bl_` keys in this browser's localStorage. Profile → “Reset demo data” restores the starting records, including demo inquiries and alerts.

## Mobile check

Open the site at 360px, 390px, 768px and 1280px wide. At 640px or less, the top menu becomes a fixed bottom bar, Browse filters collapse behind “Show filters and search”, crop details stack in one column, and buttons and fields are at least 44px tall. There should be no sideways scrolling.

## Crop pictures

BuyLokal uses only the JPG files inside `images/`. To change a crop picture, replace the matching JPG with another image that keeps the same name. A farmer's uploaded photo still takes priority, missing crop names use `leaf.jpg`, and no crop picture is loaded from another website.

## Prototype notice

This is a prototype for a school project. Accounts and data live only in the browser; there is no backend, no real emails, no payments, no delivery and no official market prices. All prices are farmer asking prices, and all suggestions are labelled as based on BuyLokal listings only. Photos are shrunk and saved in the browser, so keep them small; browser storage is limited.

## Messages
After a farmer accepts an inquiry, both sides get a Message button and a Messages page (messages.js). Messages are stored only in this browser (localStorage) because there is no server, so chat works between the Buyer and Farmer accounts on the same device.
