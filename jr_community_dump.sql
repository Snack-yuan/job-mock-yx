-- MySQL dump 10.13  Distrib 8.0.32, for Win64 (x86_64)
--
-- Host: localhost    Database: jr_community
-- ------------------------------------------------------
-- Server version	8.0.32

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
-- Table structure for table `comments`
--

DROP TABLE IF EXISTS `comments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comments` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `author_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `is_anonymous` bit(1) DEFAULT NULL,
  `likes_count` int DEFAULT NULL,
  `post_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_comment_post` (`post_id`),
  KEY `idx_comment_author` (`author_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comments`
--

LOCK TABLES `comments` WRITE;
/*!40000 ALTER TABLE `comments` DISABLE KEYS */;
INSERT INTO `comments` VALUES ('11535d4f-b551-451f-8efb-286f048df5b1','f06eb84d-7c29-48eb-8926-458ccba3c5af','这是一条测试评论','2026-08-31 11:41:14.772260',_binary '\0',0,'36d1f926-66cd-456d-8440-1a2eaa9eed14','active','2026-08-31 11:41:14.772260'),('693da54f-f4d4-4459-953b-b38c9ebedc83','14ce3564-9c0d-443e-bbe7-c36f9e09334f','12313','2026-08-31 14:41:37.242704',_binary '\0',0,'d3fe8dfb-6519-48a3-970b-5c206e9b8735','active','2026-08-31 14:41:37.242704'),('6d0202f3-6385-4a22-beea-52e71c1e62e9','f06eb84d-7c29-48eb-8926-458ccba3c5af','This is a test comment from the API test.','2026-08-31 12:36:30.529882',_binary '\0',1,'05d1b3ff-ebaf-4371-acda-b9e4c0300ccc','active','2026-08-31 12:36:30.564412');
/*!40000 ALTER TABLE `comments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `companies`
--

DROP TABLE IF EXISTS `companies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `companies` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `atmosphere` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime(6) DEFAULT NULL,
  `industry` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `interview_process` text COLLATE utf8mb4_unicode_ci,
  `location` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `risk_level` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `salary` text COLLATE utf8mb4_unicode_ci,
  `saved_count` int DEFAULT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `useful_count` int DEFAULT NULL,
  `warning` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK50ygfritln653mnfhxucoy8up` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `companies`
--

LOCK TABLES `companies` WRITE;
/*!40000 ALTER TABLE `companies` DISABLE KEYS */;
INSERT INTO `companies` VALUES ('comp-001','年轻有活力，加班较多','2026-08-31 11:42:51.000000','互联网','技术面3轮+HR面','北京','字节跳动','中风险','25K-50K*15',1,'2026-08-31 15:18:49.428000',1,'注意996');
/*!40000 ALTER TABLE `companies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `likes`
--

DROP TABLE IF EXISTS `likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `likes` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `comment_id` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `post_id` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKiw99781412a3wgj569ygbetas` (`user_id`,`post_id`),
  UNIQUE KEY `UK7a1ahey1maau8dh8w9fheh2f7` (`user_id`,`comment_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `likes`
--

LOCK TABLES `likes` WRITE;
/*!40000 ALTER TABLE `likes` DISABLE KEYS */;
INSERT INTO `likes` VALUES ('0178e832-5fce-4ce5-9084-36fafda5cd01',NULL,'2026-08-31 12:58:06.268382','ec8f2c87-dd3f-4915-ad9e-b2325517926a','f06eb84d-7c29-48eb-8926-458ccba3c5af'),('01c308dd-a867-4444-ad1b-f21c3f19b9b1',NULL,'2026-08-31 15:08:21.457526','d3fe8dfb-6519-48a3-970b-5c206e9b8735','14ce3564-9c0d-443e-bbe7-c36f9e09334f'),('0f0c4968-cc34-4e2a-aed6-914671cd0ef4','76e0f5c8-2a4b-492a-9465-b598a582b8e6','2026-08-31 12:58:46.815062',NULL,'f06eb84d-7c29-48eb-8926-458ccba3c5af'),('37bd9fe2-519c-412f-9872-92c35241df6b','nonexistent-comment-id','2026-08-31 12:36:30.581932',NULL,'f06eb84d-7c29-48eb-8926-458ccba3c5af'),('57b9b020-4bde-4731-a14f-062bdda47543','6d0202f3-6385-4a22-beea-52e71c1e62e9','2026-08-31 12:36:30.562412',NULL,'f06eb84d-7c29-48eb-8926-458ccba3c5af'),('5aff7f72-378b-40f4-9937-da174ff821cd',NULL,'2026-08-31 12:36:30.490359','nonexistent-post-id','f06eb84d-7c29-48eb-8926-458ccba3c5af'),('8308d1f1-8d62-4119-8c70-92c7055aa5a3',NULL,'2026-08-31 11:41:14.851339','36d1f926-66cd-456d-8440-1a2eaa9eed14','f06eb84d-7c29-48eb-8926-458ccba3c5af'),('cadac39c-e3ed-4ace-8469-c6bf0d29c48d',NULL,'2026-08-31 15:08:30.981986','05d1b3ff-ebaf-4371-acda-b9e4c0300ccc','14ce3564-9c0d-443e-bbe7-c36f9e09334f');
/*!40000 ALTER TABLE `likes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `link` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_read` bit(1) DEFAULT NULL,
  `type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `posts`
--

DROP TABLE IF EXISTS `posts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `posts` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `author_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `comments_count` int DEFAULT NULL,
  `company` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `is_anonymous` bit(1) DEFAULT NULL,
  `likes_count` int DEFAULT NULL,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tags` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_post_author` (`author_id`),
  KEY `idx_post_type` (`type`),
  KEY `idx_post_status` (`status`),
  KEY `idx_post_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `posts`
--

LOCK TABLES `posts` WRITE;
/*!40000 ALTER TABLE `posts` DISABLE KEYS */;
INSERT INTO `posts` VALUES ('05d1b3ff-ebaf-4371-acda-b9e4c0300ccc','f06eb84d-7c29-48eb-8926-458ccba3c5af',1,'','This is an API test post content that is long enough.','2026-08-31 12:36:30.360723',_binary '\0',1,'active','','API Test Post','rant','2026-08-31 15:08:30.981986'),('15490bc9-4e29-4627-bb06-cb88a452ce43','f06eb84d-7c29-48eb-8926-458ccba3c5af',0,'','测试内容测试内容测试内容测试内容','2026-08-31 12:21:34.031470',_binary '\0',0,'active','已读不回,薪资不符','测试标题','rant','2026-08-31 12:21:34.031470'),('2bcc84b4-f534-448f-9f00-05f804915b73','f06eb84d-7c29-48eb-8926-458ccba3c5af',0,'','这是一段超过十个字的测试内容，用于验证API','2026-08-31 12:22:59.883498',_binary '\0',0,'active','测试','正常发布测试','rant','2026-08-31 12:22:59.883498'),('36d1f926-66cd-456d-8440-1a2eaa9eed14','f06eb84d-7c29-48eb-8926-458ccba3c5af',1,'','这是一个测试帖子的内容，用于验证后端API是否正常工作。','2026-08-31 11:41:04.198635',_binary '\0',1,'active','测试,验证','测试帖子标题','rant','2026-08-31 11:41:14.854339'),('a25fbbde-1fae-4ef6-a67c-37e42fe7fed7','f06eb84d-7c29-48eb-8926-458ccba3c5af',0,'字节跳动','这是一段避坑指南测试内容超过十个字','2026-08-31 12:22:59.920547',_binary '\0',0,'active','工作环境','避坑指南测试','guide','2026-08-31 12:22:59.920547'),('b10f97b6-2a62-4c2c-bc63-c6eddddd194c','14ce3564-9c0d-443e-bbe7-c36f9e09334f',0,'','vry2342432423','2026-08-31 12:23:32.052379',_binary '\0',0,'active','','tryn','rant','2026-08-31 12:23:32.052379'),('d2935ebd-b72b-4e5f-8818-fd7e74c2b062','f06eb84d-7c29-48eb-8926-458ccba3c5af',0,'','这是一个提问测试内容超过十个字','2026-08-31 12:22:59.952652',_binary '\0',0,'active','面试','提问测试标题','question','2026-08-31 12:22:59.952652'),('d3fe8dfb-6519-48a3-970b-5c206e9b8735','14ce3564-9c0d-443e-bbe7-c36f9e09334f',1,'','23424324234','2026-08-31 12:47:26.012015',_binary '\0',1,'active','','234324','guide','2026-08-31 15:08:21.460536');
/*!40000 ALTER TABLE `posts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reports`
--

DROP TABLE IF EXISTS `reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reports` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `detail` text COLLATE utf8mb4_unicode_ci,
  `handle_note` text COLLATE utf8mb4_unicode_ci,
  `reason` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reporter_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `target_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `target_type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reports`
--

LOCK TABLES `reports` WRITE;
/*!40000 ALTER TABLE `reports` DISABLE KEYS */;
INSERT INTO `reports` VALUES ('22690509-a439-4480-a3c3-baaa4f929570','2026-08-31 12:36:30.820655','',NULL,'spam','f06eb84d-7c29-48eb-8926-458ccba3c5af','pending','nonexistent-post-id','post','2026-08-31 12:36:30.820655'),('4dcf7d23-e5d8-458c-be61-4dac7c00d570','2026-08-31 12:36:30.730556','',NULL,'spam','f06eb84d-7c29-48eb-8926-458ccba3c5af','pending','05d1b3ff-ebaf-4371-acda-b9e4c0300ccc','post','2026-08-31 12:36:30.730556');
/*!40000 ALTER TABLE `reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `saved_companies`
--

DROP TABLE IF EXISTS `saved_companies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `saved_companies` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `company_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `user_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK47xwhod121axbm587jx6p2o98` (`user_id`,`company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `saved_companies`
--

LOCK TABLES `saved_companies` WRITE;
/*!40000 ALTER TABLE `saved_companies` DISABLE KEYS */;
INSERT INTO `saved_companies` VALUES ('c97b4e64-66a3-44f8-8ebf-42aaf94c5fab','comp-001','2026-08-31 12:59:08.970947','f06eb84d-7c29-48eb-8926-458ccba3c5af');
/*!40000 ALTER TABLE `saved_companies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `saved_posts`
--

DROP TABLE IF EXISTS `saved_posts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `saved_posts` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `post_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKpow12gmyapxhj0rnq680vfgkb` (`user_id`,`post_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `saved_posts`
--

LOCK TABLES `saved_posts` WRITE;
/*!40000 ALTER TABLE `saved_posts` DISABLE KEYS */;
INSERT INTO `saved_posts` VALUES ('85360860-7413-416b-b946-d9c263418fff','2026-08-31 11:41:14.877374','36d1f926-66cd-456d-8440-1a2eaa9eed14','f06eb84d-7c29-48eb-8926-458ccba3c5af');
/*!40000 ALTER TABLE `saved_posts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `useful_companies`
--

DROP TABLE IF EXISTS `useful_companies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `useful_companies` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `company_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `user_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKlkqxysyyjriv9hcl6u7ljbh7g` (`user_id`,`company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `useful_companies`
--

LOCK TABLES `useful_companies` WRITE;
/*!40000 ALTER TABLE `useful_companies` DISABLE KEYS */;
INSERT INTO `useful_companies` VALUES ('b3279751-e1d8-4a09-829d-f2ccf4dd6303','comp-001','2026-08-31 15:18:49.427000','14ce3564-9c0d-443e-bbe7-c36f9e09334f');
/*!40000 ALTER TABLE `useful_companies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `avatar` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bio` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_admin` bit(1) DEFAULT NULL,
  `nickname` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK6dotkott2kjsp8vw4d0m25fb7` (`email`),
  UNIQUE KEY `UKr43af9ap4edm43mmtq01oddj6` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('14ce3564-9c0d-443e-bbe7-c36f9e09334f','','','2026-08-31 11:43:02.497231','admin@test.com',_binary '','管理员','$2a$10$mvEb75Behmar7ZE.SN5tMuv.RXG1K4ysZY0uVXs6KIfECOyLNGdxq','2026-08-31 11:43:02.497231','admin'),('f06eb84d-7c29-48eb-8926-458ccba3c5af','','','2026-08-31 11:40:57.131959','user2@test.com',_binary '\0','测试用户','$2a$10$llvx2StQoUxGUDVZuzLb2OyKI92BDX.PDu/l.FDcnjFIHuRm09WxC','2026-08-31 11:40:57.131959','user2');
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

-- Dump completed on 2026-08-31 15:29:00
