--
-- Dumping data for table `sponsors`
--

LOCK TABLES `sponsors` WRITE;
/*!40000 ALTER TABLE `sponsors` DISABLE KEYS */;
INSERT INTO `sponsors` VALUES (1,'CDL','34 rue Peyssonnel','Marseille','France'),(2,'Servier','50 r Carnot','Suresnes','France'),(3,'IRIS','50 r Carnot','Suresnes','France');
/*!40000 ALTER TABLE `sponsors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `studies`
--

LOCK TABLES `studies` WRITE;
/*!40000 ALTER TABLE `studies` DISABLE KEYS */;
INSERT INTO `studies` (id, cdl_study_code, sponsor_study_code, status, sponsor_id) VALUES 
(1,'2020-06', 'CL-870-20', 'active', 2),
(2,'2018-26', 'CL-870-4', 'active', 2),
(3,'2021-07', 'IS-870-2021', 'completed', 3),
(4,'2018-22', 'SP4', 'cancelled', 2);
/*!40000 ALTER TABLE `studies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `centers`
--

LOCK TABLES `centers` WRITE;
/*!40000 ALTER TABLE `centers` DISABLE KEYS */;
INSERT INTO `centers` (id, center_number, address, city, country, study_id) VALUES 
(1, 101, 'Address 1', 'Bruxelles', 'Belgique', 1),
(2, 102, 'Address 2', 'Madrid', 'Espagne', 2),
(3, 103, 'Address 3', 'Villejuif', 'France', 3);
/*!40000 ALTER TABLE `centers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `materials`
--

LOCK TABLES `materials` WRITE;
/*!40000 ALTER TABLE `materials` DISABLE KEYS */;
INSERT INTO `materials` (id, name, type, study_id) VALUES 
(1,'Kit BASELINE BIOPSY', 'material', 1),
(2,'Kit BASELINE Bcl-2 MUTATIONS', 'material', 1),
(3,'Kit BASELINE MRD', 'material', 2),
(4,'Kit SALIVA (BASELINE / IN CASE OF CR)', 'material', 2),
(5,'Kit C1D8 & C1D9', 'material', 3),
(6,'Kit Week 2', 'material', 3),
(7,'Kit For week 5 or week 9', 'material', 1);
/*!40000 ALTER TABLE `materials` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
INSERT INTO `users` (id, name, firstname, email, password, role, organization) VALUES 
(1,'center', '003', 'center@ablsa.com', 'f1891cea80fc05e433c943254c6bdabc159577a02a7395dfebbfbc4f7661d4af56f2d372131a45936de40160007368a56ef216a30cb202c66d3145fd24380906', 'manager', 'Center'),
(2,'admin', 'CDL', 'cdl@ablsa.com', 'f1891cea80fc05e433c943254c6bdabc159577a02a7395dfebbfbc4f7661d4af56f2d372131a45936de40160007368a56ef216a30cb202c66d3145fd24380906', 'admin', 'CDL'),
(3,'sponsor', 'Servier', 'sponsor@ablsa.com', 'f1891cea80fc05e433c943254c6bdabc159577a02a7395dfebbfbc4f7661d4af56f2d372131a45936de40160007368a56ef216a30cb202c66d3145fd24380906', 'manager', 'Sponsor');
UNLOCK TABLES;

--
-- Dumping data for table `token`
--

LOCK TABLES `token` WRITE;
/*!40000 ALTER TABLE `token` DISABLE KEYS */;
INSERT INTO `token` VALUES (1,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJjZW50ZXJAYWJsc2EuY29tIiwiaWF0IjoxNjk1MTQ0MTIyLCJleHAiOjE2OTU3NDg5MjJ9._QvnP2ITPlEDgfIZCnuUhTOqO6-a18ACxlWhmfuTsnY',1),(2,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywiZW1haWwiOiJjZGxAYWJsc2EuY29tIiwiaWF0IjoxNjk1MTQ0MzQ0LCJleHAiOjE2OTU3NDkxNDR9.V1gB_hst2kYj9J7DpP4anO4lLmZTRoHS1dILvCJ0QzU',2),(3,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwiZW1haWwiOiJzcG9uc29yQGFibHNhLmNvbSIsImlhdCI6MTY5NTE0NDMyNiwiZXhwIjoxNjk1NzQ5MTI2fQ.7Ve0K0NL4Fdb6Hbwt6GnRW4vOJrVf7afA__m4_wc_7Y', 3);
/*!40000 ALTER TABLE `token` ENABLE KEYS */;
UNLOCK TABLES;