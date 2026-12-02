-- 002_pricing_and_products.sql
-- Product data for AquaTrack: 6 main products and 2 add-ons (prices in pesos).
-- The delivery fee (30 pesos, delivery orders only) and the add-on rule are enforced
-- inside place_order, which is defined in schema.sql.
-- Stock values are placeholders (50 each) until the station owner gives the real numbers.
-- Regenerated from the live database on 2026-11-30; safe to run more than once.

insert into public.products
  (id, name, price, stock, is_active, category, container_style, unlocks_addons, image_url, sort_order)
values
  ('faaadb30-5389-4a7d-a2c4-27b576b92204', '5-Gallon Water Refill (Slim Container with Faucet)', 150, 50, true, 'refill', 'slim', true, '/products/slim-refill.jpg', 10),
  ('db3a2a90-5656-449d-9f8d-e3411b607661', '5-Gallon Water Refill (Round Dispenser Container)', 100, 50, true, 'refill', 'round', true, '/products/round-refill.jpg', 20),
  ('d1c6adbf-3335-43c7-b426-c0ec9a8cb803', '5-Gallon Brand-New Container with Water (Slim with Faucet)', 1025, 50, true, 'new_with_water', 'slim', true, '/products/slim-refill.jpg', 30),
  ('6244a6a4-9d5a-4a83-a48b-50f394d50991', '5-Gallon Brand-New Container with Water (Round Dispenser Jug)', 575, 50, true, 'new_with_water', 'round', true, '/products/round-refill.jpg', 40),
  ('a6cba7b8-2b38-4235-b49a-0d612434b48b', '5-Gallon Empty Brand-New Container (Slim with Faucet)', 900, 50, true, 'new_container', 'slim', false, '/products/slim-empty.jpg', 50),
  ('f1d5782d-502b-4813-b584-4cf00d03a698', '5-Gallon Empty Brand-New Container (Round Dispenser Jug)', 500, 50, true, 'new_container', 'round', false, '/products/round-empty.jpg', 60),
  ('a5cc8ac2-6113-4d1e-b9fd-b350925e82b9', 'Replacement Faucet / Spigot (for slim jugs)', 28, 50, true, 'addon', 'slim', false, '/products/spigot.jpg', 70),
  ('fd9aad72-c86a-401e-8fa7-5757d3434b24', 'Non-Spill Cap / Seal (for round jugs)', 8, 50, true, 'addon', 'round', false, '/products/cap.jpg', 80)
on conflict (id) do nothing;