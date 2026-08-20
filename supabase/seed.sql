-- Marcas relevantes del mercado paraguayo para poblar los selectores.
insert into public.vehicle_makes (name, country) values
  ('Toyota', 'Japón'), ('Hyundai', 'Corea del Sur'), ('Kia', 'Corea del Sur'),
  ('Chevrolet', 'Estados Unidos'), ('Volkswagen', 'Alemania'), ('Nissan', 'Japón'),
  ('Suzuki', 'Japón'), ('Mitsubishi', 'Japón'), ('Isuzu', 'Japón'),
  ('Geely', 'China'), ('Jetour', 'China'), ('Changan', 'China'),
  ('Fiat', 'Italia'), ('Mazda', 'Japón'), ('Honda', 'Japón'),
  ('Ford', 'Estados Unidos'), ('BYD', 'China'), ('Great Wall/Haval', 'China'),
  ('Renault', 'Francia'), ('Peugeot', 'Francia'), ('Mercedes-Benz', 'Alemania'), ('BMW', 'Alemania')
on conflict (name) do nothing;

-- Modelos frecuentes agrupados por marca y segmento.
insert into public.vehicle_models (make_id, name, market_segment, is_current)
select m.id, v.model, v.segment, true
from (values
  ('Toyota', 'Hilux', 'Pickup'), ('Toyota', 'Corolla Cross', 'SUV'), ('Toyota', 'RAV4', 'SUV'),
  ('Hyundai', 'HB20', 'Hatchback'), ('Hyundai', 'Creta', 'SUV'), ('Hyundai', 'Tucson', 'SUV'),
  ('Kia', 'Sportage', 'SUV'), ('Kia', 'Sorento', 'SUV'), ('Kia', 'K3', 'Sedán'),
  ('Chevrolet', 'S10', 'Pickup'), ('Chevrolet', 'Tracker', 'SUV'), ('Chevrolet', 'Onix', 'Hatchback'),
  ('Volkswagen', 'Amarok', 'Pickup'), ('Volkswagen', 'T-Cross', 'SUV'),
  ('Nissan', 'Frontier', 'Pickup'), ('Nissan', 'Kicks', 'SUV'),
  ('Suzuki', 'Jimny', 'SUV'), ('Mitsubishi', 'L200', 'Pickup'),
  ('Isuzu', 'D-Max', 'Pickup'), ('Geely', 'Coolray', 'SUV'),
  ('Jetour', 'X70', 'SUV'), ('Changan', 'CS55 Plus', 'SUV'),
  ('Fiat', 'Pulse', 'SUV'), ('BYD', 'Dolphin', 'Eléctrico')
) as v(make, model, segment)
join public.vehicle_makes m on m.name = v.make
on conflict (make_id, name) do nothing;

-- Publicaciones de demostración para validar búsquedas y compatibilidad.
insert into public.listings
  (slug, name, brand, category, part_number, description, price_guaranies, stock, city, compatibility, verified_compatibility)
values
  ('pastillas-freno-akebono-hilux', 'Kit de pastillas de freno Akebono', 'Akebono', 'Frenos', 'ACT1344', 'Juego delantero para pickup.', 385000, 18, 'Asunción', '[{"make":"Toyota","model":"Hilux","year_from":2016,"year_to":2024}]', true),
  ('filtro-aceite-denso-toyota', 'Filtro de aceite Denso', 'Denso', 'Filtros', 'DO-1001', 'Filtro de aceite para varias aplicaciones Toyota.', 68000, 42, 'Asunción', '[{"make":"Toyota","model":"Corolla"},{"make":"Toyota","model":"Vitz"}]', true),
  ('bobina-encendido-ngk-premio', 'Bobina de encendido NGK', 'NGK', 'Electricidad', 'U5084', 'Bobina individual de encendido.', 295000, 12, 'San Lorenzo', '[{"make":"Toyota","model":"Premio"},{"make":"Toyota","model":"Allion"}]', true),
  ('filtro-combustible-hilux', 'Filtro de combustible diésel', 'Sakura', 'Filtros', 'FC-1114', 'Elemento filtrante para motores diésel.', 145000, 25, 'Capiatá', '[{"make":"Toyota","model":"Hilux","engine":"2.8 Turbo Diésel"}]', false),
  ('amortiguador-delantero-corolla', 'Amortiguador delantero', 'KYB', 'Suspensión', '334451', 'Amortiguador delantero a gas.', 520000, 8, 'Fernando de la Mora', '[{"make":"Toyota","model":"Corolla"}]', false),
  ('kit-embrague-frontier', 'Kit de embrague Nissan Frontier', 'Exedy', 'Transmisión', 'NSK-2200', 'Placa, disco y rulemán.', 1850000, 6, 'Luque', '[{"make":"Nissan","model":"Frontier"}]', false)
on conflict (slug) do nothing;
