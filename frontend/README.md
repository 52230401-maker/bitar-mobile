# Bitar Mobile

A storefront for Bitar Mobile, a phone shop in Lebanon. You can browse phones, smartwatches, earbuds and accessories, add them to a cart, place an order, and send the shop a message.

![Bitar Mobile home page](docs/screenshots/home.png)

It has a React front end, an Express API and a MySQL database. It is a university project, so some things are left out on purpose. More on that under [What it doesn't do](#what-it-doesnt-do).

## What's in it

- A home page with the shop logo and a short intro
- Four product categories: smartphones, smartwatches, accessories and AirPods
- A search box on each category page
- A cart where you can change quantities, remove items and see the total in USD
- Login and signup pages, plus an account page that lists your orders
- A contact page with the shop's phone numbers and a message form
- A layout that works on phones. The sidebar turns into a top bar on small screens.

## Screenshots

A category page, with search and the product cards:

![Smartphones category page](docs/screenshots/products.png)

The cart:

![Cart with two products and the order summary](docs/screenshots/cart.png)

On a phone:

<p>
  <img src="docs/screenshots/mobile-home.png" alt="Home page on a phone" width="300" />
  <img src="docs/screenshots/mobile-products.png" alt="Smartwatches page on a phone" width="300" />
</p>

## Built with

- React 19
- Vite 8
- Tailwind CSS 4
- React Router 7 for the pages
- React Toastify for the small pop-up messages
- Express 5 for the API
- MySQL, through `mysql2`

Everything is plain JavaScript. There is no TypeScript.

## Running it on your machine

You need MySQL or MariaDB (XAMPP works), and Node.js 20.19 or newer (22.12+ also works). That's what Vite 8 asks for. Check yours with `node -v`.

```bash
git clone https://github.com/52230401-maker/bitar-mobile.git
cd bitar-mobile
```

Create the database. `schema.sql` creates the tables. `update.sql` adjusts some columns and adds the sample products:

```bash
cd backend
mysql -u root -p < schema.sql
mysql -u root -p < update.sql
```

You can also import the two files with phpMyAdmin, in that order. If you already have the `bitar_store` tables, import only `update.sql`. Run it once.

Start the backend. It runs on port 5001:

```bash
npm install
DB_PASSWORD=yourpassword npm run dev
```

On Windows PowerShell, run `$env:DB_PASSWORD="yourpassword"` first, then `npm run dev`. If your MySQL user has no password, leave it out. `DB_HOST`, `DB_PORT` and `DB_USER` can be set the same way. The defaults are `localhost`, `3306` and `root`.

Then, in another terminal, start the frontend from the project folder:

```bash
cd frontend
npm install
npm run dev
```

Vite prints a local address when it starts, usually `http://localhost:5173`. Open it in the browser. The first page is the login screen. Create an account and you are logged in straight away.

The frontend commands:

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server with hot reload |
| `npm run build` | Builds the production version into `dist/` |
| `npm run preview` | Serves the built version locally so you can check it |
| `npm run lint` | Runs ESLint |

If `npm run dev` fails on macOS or Linux with "Permission denied", the files in `node_modules/.bin` lost their execute permission. Run `chmod +x node_modules/.bin/*` and try again.

## API

| Route | What it does |
| --- | --- |
| `POST /signup` | Creates a user |
| `POST /login` | Checks the email and password |
| `GET /products` | Lists the products |
| `POST /orders` | Saves an order and its items |
| `GET /orders?userId=1` | Lists a user's orders with their items |
| `POST /addMessages` | Saves a contact message |

The frontend calls these through `/api`, which Vite forwards to port 5001.

## Database

- `user`: accounts, with hashed passwords
- `products`: the catalogue. `quantity` is the stock and goes down with each order
- `orders`: one row per order, linked to a user
- `orders_items`: the products in each order, with the quantity and the price at that time
- `contact_messages`: contact form messages

## How the project is laid out

```
backend/
  index.js            the API routes
  db.js               MySQL connection
  schema.sql          tables
  update.sql          column changes and sample products
frontend/
  src/
    main.jsx          entry point
    App.jsx           routes, plus the products, cart and logged-in user state
    index.css         Tailwind import, colors, fonts and animations
    components/
      Sidebar.jsx     navigation
      Home.jsx
      Login.jsx, Signup.jsx, MyAccount.jsx, MyOrders.jsx
      products.jsx    the "All products" page
      ProductCategory.jsx   shared layout for the product pages
      SmartPhones.jsx, SmartWatches.jsx, Accessories.jsx, Airpods.jsx
      SearchBar.jsx, Counter.jsx
      Cart.jsx
      Contact.jsx
    utils/
      api.js          calls the backend
      formatCurrency.js
  public/products/    product illustrations (SVG)
  docs/screenshots/   the images used in this README
```

To add or change a product, edit the `products` table in MySQL.

## Changing the look

The styling is Tailwind classes inside the components. The shared pieces are in `src/index.css`:

- The accent color is the `--color-brand-*` set. It is orange right now. Change those ten values and the buttons, links and highlights follow.
- The fonts are DM Sans for text and Manrope for headings, loaded from Google Fonts in `index.html`.
- The animations (`fade-up`, `scale-in` and the rest) are defined in the same file. They switch off for people who have "reduce motion" turned on in their system settings.

Tailwind is connected through `.postcssrc.json`, so there is nothing about it in `vite.config.js`.

## What it doesn't do

Current limitations:

- There is no real authentication: no sessions and no tokens. The API trusts the `userId` it receives, so anyone could read another user's orders. Don't put it online with real customers.
- The cart is lost when you refresh the page. The logged-in user is remembered in the browser.
- There is no admin page. Products and order statuses are changed directly in MySQL.
- There is no payment.
- The contact form saves messages in MySQL; it does not email them.
- Prices and products are sample data.

## Author

Akram Saadyeh
