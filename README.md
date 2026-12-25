# Atelier — Editorial E-Commerce Storefront

A responsive React e-commerce web application built for **Assignment No. 3: React-Based Web Application** (`Web Application Development`).

Atelier presents a calm, editorial storefront inspired by minimalist luxury retail — warm linen surfaces, hairline structural rules, Cormorant Garamond + Plus Jakarta Sans typography, live REST API product data, and a persistent shopping bag.

## Features

- **Editorial Home (`/`)**: Asymmetric split hero, curated department rail, featured live arrivals, studio overview, and validated newsletter signup.
- **Collection Archive (`/shop`)**: Live search across titles/brands/descriptions, category tabs synchronized with URL query params, max-price range slider, and sorting (`Featured`, `Price`, `Rating`, `Name`).
- **Product Detail (`/product/:id`)**: Multi-image gallery switcher, stock & shipping specifications, quantity selector, customer reviews from the API, and related items from the same department.
- **Shopping Bag (`/cart` + Slide-Over Drawer)**: Add/remove items, quantity steppers, complimentary shipping progress bar, promo code validation (`ATELIER10` for 10% off, `WELCOME15` for 15% off), and `localStorage` persistence.
- **Checkout (`/checkout`)**: Controlled React form with field validation and an instant order confirmation receipt.

## Assignment Concepts Implemented

| Category | Where It Appears |
| --- | --- |
| **JavaScript** | Arrow functions, arrays/objects, `map()`, `filter()`, `find()`, destructuring, and spread operator across `productsApi.js`, `CartContext.jsx`, and page components |
| **React** | Reusable functional components (`Header`, `Footer`, `ProductCard`, `CartDrawer`, `LoadingGrid`, `Toast`), props, `useState`, lists/keys, and conditional rendering |
| **User Interaction** | Controlled inputs for search, price slider, sorting, newsletter, promo code, and validated checkout form |
| **API Integration** | `fetch()` from [DummyJSON Products API](https://dummyjson.com/docs/products) inside `useEffect` with `AbortController`, skeleton loading states, and retryable error panels |
| **Routing & Shared State** | `react-router-dom` across 6 routes (`/`, `/shop`, `/product/:id`, `/cart`, `/checkout`, `*`) + Context API (`ProductContext` & `CartContext`) |
| **Styling** | Handcrafted responsive CSS with custom properties (`src/styles/`), zero heavy UI frameworks |

## Public API Used

- Catalog collections: `https://dummyjson.com/products/category/{slug}?limit=8`
  - Curated departments: `fragrances`, `skin-care`, `home-decoration`, `womens-bags`, `sunglasses`, `furniture`
- Individual product fallback: `https://dummyjson.com/products/{id}`

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Deployment (Vercel / Netlify)

- **Vercel**: Import the GitHub repository; `vercel.json` handles SPA route rewrites automatically.
- **Netlify**: Set build command to `npm run build` and publish directory to `dist`; `public/_redirects` handles SPA routing automatically.

## Folder Structure

```text
atelier-store/
├── public/
│   └── _redirects
├── src/
│   ├── api/productsApi.js
│   ├── components/
│   │   ├── CartDrawer.jsx
│   │   ├── Footer.jsx
│   │   ├── Header.jsx
│   │   ├── LoadingGrid.jsx
│   │   ├── ProductCard.jsx
│   │   ├── ScrollToTop.jsx
│   │   └── Toast.jsx
│   ├── context/
│   │   ├── CartContext.jsx
│   │   └── ProductContext.jsx
│   ├── pages/
│   │   ├── CartPage.jsx
│   │   ├── CheckoutPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── NotFoundPage.jsx
│   │   ├── ProductDetailPage.jsx
│   │   └── ShopPage.jsx
│   ├── styles/
│   │   ├── global.css
│   │   ├── layout.css
│   │   ├── pages.css
│   │   └── tokens.css
│   ├── utils/formatters.js
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```
