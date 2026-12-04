<?php
// Connexion à la base, partagée par les deux autres fichiers PHP
$pdo = new PDO('sqlite:' . __DIR__ . '/scores.sqlite');
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$pdo->exec("CREATE TABLE IF NOT EXISTS scores (pseudo TEXT NOT NULL UNIQUE COLLATE NOCASE, score INTEGER NOT NULL)");
?>
