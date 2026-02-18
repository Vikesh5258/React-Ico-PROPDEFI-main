-- MySQL dump 10.13  Distrib 9.3.0, for macos15.2 (arm64)
--
-- Host: localhost    Database: people_ico
-- ------------------------------------------------------
-- Server version	9.3.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `ico_purchases`
--

DROP TABLE IF EXISTS `ico_purchases`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ico_purchases` (
  `id` int NOT NULL AUTO_INCREMENT,
  `address` varchar(255) NOT NULL,
  `crypto_value` varchar(100) NOT NULL,
  `payment_type` varchar(100) DEFAULT NULL,
  `ptc_tokens` varchar(100) NOT NULL,
  `trans_hash` varchar(255) NOT NULL,
  `usd_value_of_crypto` varchar(100) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `sale_type` varchar(100) NOT NULL,
  `status` varchar(100) DEFAULT 'pending',
  `referrer_bonus` varchar(100) DEFAULT '0.00',
  `referrer_address` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `trans_hash` (`trans_hash`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
-- COLLATE=utf8mb4_0900_ai_ci


/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ico_purchases`
--

LOCK TABLES `ico_purchases` WRITE;
/*!40000 ALTER TABLE `ico_purchases` DISABLE KEYS */;
/*!40000 ALTER TABLE `ico_purchases` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stakes`
--

DROP TABLE IF EXISTS `stakes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stakes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `plan_id` varchar(255) NOT NULL,
  `wallet_address` varchar(255) NOT NULL,
  `amount` varchar(255) NOT NULL,
  `stake_hash` varchar(255) NOT NULL,
  `rewardfee` varchar(255) NOT NULL,
  `stake_time` varchar(255) NOT NULL,
  `stake_status` enum('PENDING','SUCCESS','CANCELLED','COMPLETED','REQUESTED') NOT NULL DEFAULT 'PENDING',
  `withdraw_hash` varchar(255) DEFAULT NULL,
  `withdraw_status` enum('PENDING','SUCCESS','CANCELLED','COMPLETED','REQUESTED') NOT NULL DEFAULT 'PENDING',
  `valid_till` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL,
  `rewardAmount` varchar(100) DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stakes`
--

LOCK TABLES `stakes` WRITE;
/*!40000 ALTER TABLE `stakes` DISABLE KEYS */;
/*!40000 ALTER TABLE `stakes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `wallet_address` varchar(255) NOT NULL,
  `PTC_REF_ID` varchar(20) NOT NULL,
  `referred_by` varchar(20) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `referrer_address` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `wallet_address` (`wallet_address`),
  UNIQUE KEY `PTC_REF_ID` (`PTC_REF_ID`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-07-17 18:08:36



CREATE TABLE IF NOT EXISTS referral_claims (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  referrer_id VARCHAR(255) NOT NULL,
  referred_user_id VARCHAR(255) NOT NULL,
  amount DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  status ENUM('Pending','Success','Rejected') NOT NULL DEFAULT 'Pending',
  transaction_id VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_referrer (referrer_id),
  KEY idx_referred (referred_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



CREATE TABLE IF NOT EXISTS token_sales (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  type VARCHAR(100) NOT NULL,
  name VARCHAR(255) NOT NULL,
  token_quantity DECIMAL(38,18) NOT NULL DEFAULT 0,
  minimum_purchase DECIMAL(38,18) NOT NULL DEFAULT 0,
  maximum_purchase DECIMAL(38,18) NOT NULL DEFAULT 0,
  price DECIMAL(18,8) DEFAULT NULL,
  status ENUM('active','inactive','closed') NOT NULL DEFAULT 'inactive',
  start_at DATETIME NOT NULL,
  end_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



CREATE TABLE IF NOT EXISTS settings (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  site_name VARCHAR(255) DEFAULT NULL,
  site_logo VARCHAR(255) DEFAULT NULL,
  token_logo VARCHAR(255) DEFAULT NULL,
  whitepaper VARCHAR(255) DEFAULT NULL,
  owner_address VARCHAR(255) DEFAULT NULL,
  referral_level1 DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  referral_level2 DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  referral_level3 DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  kyc_enabled TINYINT(1) NOT NULL DEFAULT 0,
  token_name VARCHAR(255) DEFAULT NULL,
  token_symbol VARCHAR(50) DEFAULT NULL,
  chain VARCHAR(100) DEFAULT NULL,
  token_decimal INT NOT NULL DEFAULT 18,
  contract_address VARCHAR(255) DEFAULT NULL,
  crypto_decimal INT NOT NULL DEFAULT 4,
  fiat_decimal INT NOT NULL DEFAULT 2,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS admin_withdraw (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  coin VARCHAR(50) NOT NULL,
  amount DECIMAL(38,18) NOT NULL DEFAULT 0,
  to_address VARCHAR(255) NOT NULL,
  tx_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY tx_hash_unique (tx_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


