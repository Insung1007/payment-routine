CREATE DATABASE IF NOT EXISTS payment_routine CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE payment_routine;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  nickname VARCHAR(50) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  category VARCHAR(40) NOT NULL,
  cancel_url VARCHAR(255) DEFAULT NULL
);

CREATE TABLE IF NOT EXISTS plans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  service_id INT NOT NULL,
  name VARCHAR(80) NOT NULL,
  list_price INT NOT NULL,
  cycle_months INT NOT NULL DEFAULT 1,
  checked_at DATE NOT NULL,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS plan_benefits (
  id INT AUTO_INCREMENT PRIMARY KEY,
  plan_id INT NOT NULL,
  service_id INT NOT NULL,
  note VARCHAR(60) DEFAULT NULL,
  UNIQUE KEY uq_plan_service (plan_id, service_id),
  FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE CASCADE,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS recurring_payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  plan_id INT NOT NULL,
  price INT NOT NULL,
  cycle_months INT NOT NULL DEFAULT 1,
  billing_day INT NOT NULL,
  start_date DATE NOT NULL,
  status ENUM('active', 'paused', 'canceled') NOT NULL DEFAULT 'active',
  picked_svc VARCHAR(80) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  recurring_payment_id INT NOT NULL,
  paid_on DATE NOT NULL,
  amount INT NOT NULL,
  UNIQUE KEY uq_recurring_paid_on (recurring_payment_id, paid_on),
  FOREIGN KEY (recurring_payment_id) REFERENCES recurring_payments(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS usage_checks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  recurring_payment_id INT NOT NULL,
  `month` CHAR(7) NOT NULL,
  used TINYINT(1) NOT NULL DEFAULT 1,
  UNIQUE KEY uq_recurring_month (recurring_payment_id, `month`),
  FOREIGN KEY (recurring_payment_id) REFERENCES recurring_payments(id) ON DELETE CASCADE
);
