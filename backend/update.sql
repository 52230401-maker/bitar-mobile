USE `bitar_store`;

ALTER TABLE `user`
  MODIFY `Full_name` varchar(100) NOT NULL,
  MODIFY `phone_number` varchar(20) NOT NULL,
  MODIFY `password` varchar(255) NOT NULL,
  DROP COLUMN `confirm_password`,
  ADD UNIQUE KEY `email` (`email`);

ALTER TABLE `products`
  MODIFY `price` decimal(10,2) NOT NULL,
  ADD COLUMN `label` varchar(50) NOT NULL DEFAULT '',
  ADD COLUMN `image` varchar(255) NOT NULL DEFAULT '',
  ADD COLUMN `alt` varchar(255) NOT NULL DEFAULT '';

ALTER TABLE `orders`
  ADD COLUMN `status` varchar(20) NOT NULL DEFAULT 'pending',
  ADD COLUMN `created_at` timestamp NOT NULL DEFAULT current_timestamp();

ALTER TABLE `orders_items`
  MODIFY `price` decimal(10,2) NOT NULL;

INSERT INTO `products` (`categories`, `product_name`, `description`, `price`, `quantity`, `label`, `image`, `alt`) VALUES
  ('Smartphones', 'Everyday Smartphone', 'A dependable everyday phone with a clean, modern design.', 399, 50, '01 / SMARTPHONE', '/products/smartphone.svg', 'Illustration of a black smartphone'),
  ('Smartphones', 'Classic Smartphone', 'A sleek device for staying in touch throughout the day.', 329, 50, '02 / SMARTPHONE', '/products/smartphone-classic.svg', 'Illustration of a slim silver smartphone'),
  ('AirPods', 'Wireless Earbuds', 'Compact wireless audio for calls and your favorite music.', 129, 50, '01 / AUDIO', '/products/earbuds.svg', 'Illustration of a pair of white wireless earbuds'),
  ('AirPods', 'Wireless Earbuds Case', 'A pocket-sized charging case for listening on the go.', 39, 50, '02 / AUDIO', '/products/earbuds-case.svg', 'Illustration of a wireless earbuds charging case'),
  ('Accessories', 'Wall Charger', 'A compact charger for your everyday setup.', 19, 50, '01 / ACCESSORY', '/products/charger.svg', 'Illustration of a compact wall charger'),
  ('Accessories', 'Charging Cable', 'A simple, durable cable for charging your devices.', 12, 50, '02 / ACCESSORY', '/products/cable.svg', 'Illustration of a coiled charging cable'),
  ('Smartwatches', 'Everyday Smartwatch', 'A versatile companion for your everyday routine.', 129, 50, '01 / SMARTWATCH', '/products/smartwatch.svg', 'Illustration of a black smartwatch'),
  ('Smartwatches', 'Active Smartwatch', 'A lightweight watch with a comfortable sport-style band.', 179, 50, '02 / SMARTWATCH', '/products/smartwatch-active.svg', 'Illustration of a sport-style smartwatch');
