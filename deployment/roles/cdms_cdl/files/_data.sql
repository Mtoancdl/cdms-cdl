--
-- Dumping data for table `centers`
--

LOCK TABLES `centers` WRITE;
/*!40000 ALTER TABLE `centers` DISABLE KEYS */;
INSERT INTO `centers` VALUES (1,'Centre 1','addresse','Bruxelles','Belgique'),(2,'Centre 2','addresse','Madrid','Espagne'),(3,'Centre 3','addresse','France','Villejuif');
/*!40000 ALTER TABLE `centers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `kits`
--

LOCK TABLES `materials` WRITE;
/*!40000 ALTER TABLE `kits` DISABLE KEYS */;
INSERT INTO `materials` VALUES (1,'Kit BASELINE BIOPSY'),(2,'Kit BASELINE Bcl-2 MUTATIONS'),(3,'Kit BASELINE MRD'),(4,'Kit SALIVA (BASELINE / IN CASE OF CR)'),(5,'Kit C1D8 & C1D9'),(6,'Kit Week 2'),(7,'Kit For week 5 or week 9');
/*!40000 ALTER TABLE `kits` ENABLE KEYS */;
UNLOCK TABLES;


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
INSERT INTO `studies` VALUES (1,'2020-06'),(2,'2018-26'),(3,'2021-07'),(4,'2018-22');
/*!40000 ALTER TABLE `studies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `token`
--

LOCK TABLES `token` WRITE;
/*!40000 ALTER TABLE `token` DISABLE KEYS */;
INSERT INTO `token` VALUES (1,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJjZW50ZXJAYWJsc2EuY29tIiwiaWF0IjoxNjk1MTQ0MTIyLCJleHAiOjE2OTU3NDg5MjJ9._QvnP2ITPlEDgfIZCnuUhTOqO6-a18ACxlWhmfuTsnY',1),(2,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywiZW1haWwiOiJjZGxAYWJsc2EuY29tIiwiaWF0IjoxNjk1MTQ0MzQ0LCJleHAiOjE2OTU3NDkxNDR9.V1gB_hst2kYj9J7DpP4anO4lLmZTRoHS1dILvCJ0QzU',3),(3,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwiZW1haWwiOiJzcG9uc29yQGFibHNhLmNvbSIsImlhdCI6MTY5NTE0NDMyNiwiZXhwIjoxNjk1NzQ5MTI2fQ.7Ve0K0NL4Fdb6Hbwt6GnRW4vOJrVf7afA__m4_wc_7Y',2);
/*!40000 ALTER TABLE `token` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Doe','John','center@ablsa.com','f1891cea80fc05e433c943254c6bdabc159577a02a7395dfebbfbc4f7661d4af56f2d372131a45936de40160007368a56ef216a30cb202c66d3145fd24380906'),(2,'Doe','Jane','sponsor@ablsa.com','f1891cea80fc05e433c943254c6bdabc159577a02a7395dfebbfbc4f7661d4af56f2d372131a45936de40160007368a56ef216a30cb202c66d3145fd24380906'),(3,'Errafyqy','Mohamed','cdl@ablsa.com','f1891cea80fc05e433c943254c6bdabc159577a02a7395dfebbfbc4f7661d4af56f2d372131a45936de40160007368a56ef216a30cb202c66d3145fd24380906');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;