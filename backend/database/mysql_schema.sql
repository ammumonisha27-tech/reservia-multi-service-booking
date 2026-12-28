-- Reservia Multi-Service Booking Platform
-- MySQL 8.0+ Schema & Initial Seed Script

CREATE DATABASE IF NOT EXISTS reservia_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE reservia_db;

CREATE TABLE IF NOT EXISTS reservia_services (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  category VARCHAR(16) NOT NULL,
  name VARCHAR(120) NOT NULL,
  location VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  price INT UNSIGNED NOT NULL,
  price_unit VARCHAR(24) NOT NULL DEFAULT 'session',
  capacity_label VARCHAR(48) NOT NULL DEFAULT '45 min',
  rating DECIMAL(2,1) NOT NULL DEFAULT 4.8,
  image_url VARCHAR(500) NOT NULL DEFAULT '',
  amenities JSON NOT NULL,
  time_slots JSON NOT NULL,
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  INDEX idx_service_category (category),
  INDEX idx_service_available (is_available)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS reservia_bookings (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  reference_code VARCHAR(24) NOT NULL UNIQUE,
  service_id BIGINT NOT NULL,
  user_id INT NOT NULL,
  customer_phone VARCHAR(24) NOT NULL,
  booking_date DATE NOT NULL,
  end_date DATE NULL,
  time_slot VARCHAR(64) NOT NULL,
  guests INT UNSIGNED NOT NULL DEFAULT 1,
  total_price INT UNSIGNED NOT NULL,
  notes TEXT NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'pending',
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  INDEX idx_booking_date (booking_date),
  INDEX idx_booking_status (status),
  CONSTRAINT fk_booking_service FOREIGN KEY (service_id) REFERENCES reservia_services(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO reservia_services (category, name, location, description, price, price_unit, capacity_label, rating, image_url, amenities, time_slots, is_available)
VALUES
  ('barber', 'The Brass Razor Studio', 'Anna Nagar, Chennai', 'Precision scissor cuts, hot towel straight-razor shaves, and botanical beard conditioning.', 650, 'session', '45 min', 4.9, '/src/assets/images/barber_classic_lounge_1798431618589.jpg', JSON_ARRAY('Hot Towel Shave', 'Head Massage', 'Organic Oils'), JSON_ARRAY('09:30 AM', '11:00 AM', '01:00 PM', '03:30 PM', '05:30 PM'), 1),
  ('barber', 'Atelier Grooming Lounge', 'Nungambakkam, Chennai', 'Executive fade cuts, scalp detox rituals, and groom-party prep packages.', 950, 'session', '60 min', 4.8, '/src/assets/images/barber_royal_grooming_1798431620498.jpg', JSON_ARRAY('Scalp Detox', 'Espresso Bar', 'Beard Sculpting'), JSON_ARRAY('10:00 AM', '11:30 AM', '02:00 PM', '04:00 PM', '06:00 PM'), 1),
  ('hotel', 'The Parkside Executive Suite', 'Guindy, Chennai', 'Corner skyline suite featuring smoked oak paneling, king linen bedding, and complimentary breakfast.', 6800, 'night', 'Up to 3 guests', 4.9, '/src/assets/images/hotel_grand_suite_1798431620379.jpg', JSON_ARRAY('Breakfast Included', 'High-Speed Wi-Fi', 'Airport Transfer'), JSON_ARRAY('12:00 PM Check-in', '02:00 PM Check-in', '04:00 PM Check-in'), 1),
  ('hotel', 'Cypress Courtyard Resort', 'East Coast Road, Mahabalipuram', 'Tranquil garden-facing boutique hotel built around a slate lap pool and stone terraces.', 9400, 'night', 'Up to 4 guests', 4.8, '/src/assets/images/hotel_garden_resort_1798431622352.jpg', JSON_ARRAY('Pool Access', 'Private Terrace', 'Coastal Dining'), JSON_ARRAY('01:00 PM Check-in', '02:00 PM Check-in', '03:00 PM Check-in'), 1),
  ('hall', 'The Grand Coffered Ballroom', 'T. Nagar, Chennai', 'Column-free wedding and gala hall with 22-foot ceilings, integrated stage lighting, and dining foyer.', 85000, 'day', 'Up to 650 guests', 4.9, '/src/assets/images/hall_grand_ballroom_1798431620656.jpg', JSON_ARRAY('Stage & Sound', 'Bridal Suites', 'Valet Parking'), JSON_ARRAY('Full Day', 'Morning Slot', 'Evening Reception'), 1),
  ('hall', 'Travertine Atrium Pavilion', 'Adyar, Chennai', 'Glass-walled event hall suited for engagements, dinners, and corporate product launches.', 48000, 'day', 'Up to 250 guests', 4.8, '/src/assets/images/hero_showcase_venue_1798431619050.jpg', JSON_ARRAY('Natural Daylight', 'AV Projector', 'Outdoor Lawn'), JSON_ARRAY('Full Day', 'Half Day Morning', 'Evening Gala'), 1);
