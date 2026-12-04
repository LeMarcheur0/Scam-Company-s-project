<?php
require __DIR__ . '/db.php';
// Les 10 meilleurs scores (aucune donnée utilisateur dans cette requête)
$resultat = $pdo->query("SELECT pseudo, score FROM scores ORDER BY score DESC LIMIT 100");

// On renvoie les lignes au format JSON, que le JavaScript sait lire
header('Content-Type: application/json');
echo json_encode($resultat->fetchAll(PDO::FETCH_ASSOC));
?>
