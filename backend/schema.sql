CREATE DATABASE IF NOT EXISTS bitar_store CHARACTER SET utf8mb4;
USE bitar_store;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  category VARCHAR(50) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  label VARCHAR(50) NOT NULL,
  description VARCHAR(255) NOT NULL,
  image VARCHAR(255) NOT NULL,
  alt VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  total DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  messages TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO products (name, category, price, label, description, image, alt) VALUES
  ('Everyday Smartphone', 'Smartphones', 399, '01 / SMARTPHONE', 'A dependable everyday phone with a clean, modern design.', '/products/smartphone.svg', 'Illustration of a black smartphone'),
  ('Classic Smartphone', 'Smartphones', 329, '02 / SMARTPHONE', 'A sleek device for staying in touch throughout the day.', '/products/smartphone-classic.svg', 'Illustration of a slim silver smartphone'),
  ('Wireless Earbuds', 'AirPods', 129, '01 / AUDIO', 'Compact wireless audio for calls and your favorite music.', '/products/earbuds.svg', 'Illustration of a pair of white wireless earbuds'),
  ('Wireless Earbuds Case', 'AirPods', 39, '02 / AUDIO', 'A pocket-sized charging case for listening on the go.', '/products/earbuds-case.svg', 'Illustration of a wireless earbuds charging case'),
  ('Wall Charger', 'Accessories', 19, '01 / ACCESSORY', 'A compact charger for your everyday setup.', '/products/charger.svg', 'Illustration of a compact wall charger'),
  ('Charging Cable', 'Accessories', 12, '02 / ACCESSORY', 'A simple, durable cable for charging your devices.', '/products/cable.svg', 'Illustration of a coiled charging cable'),
  ('Everyday Smartwatch', 'Smartwatches', 129, '01 / SMARTWATCH', 'A versatile companion for your everyday routine.', '/products/smartwatch.svg', 'Illustration of a black smartwatch'),
  ('Active Smartwatch', 'Smartwatches', 179, '02 / SMARTWATCH', 'A lightweight watch with a comfortable sport-style band.', '/products/smartwatch-active.svg', 'Illustration of a sport-style smartwatch');
