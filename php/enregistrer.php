<?php
require __DIR__ . '/db.php';

// 1. On récupère et on nettoie ce qui arrive
$pseudo = trim($_POST['pseudo'] ?? '');
$score = $_POST['score'] ?? '';

// 2. On vérifie AVANT de toucher à la base
if ($pseudo === '' || mb_strlen($pseudo) > 20) {
    http_response_code(400);
    echo "Pseudo invalide (1 à 20 caractères)";
    exit;
}
if (!ctype_digit($score) || (int)$score > 1000000) {
    http_response_code(400);
    echo "Score invalide (nombre entier entre 0 et 1 000 000)";
    exit;
}

// 3. Requête préparée : le SQL et les données voyagent séparément.
//    Si le pseudo existe déjà, on ne crée pas de doublon :
//    on garde le plus grand des deux scores (l'ancien ou le nouveau)
$stmt = $pdo->prepare("
    INSERT INTO scores (pseudo, score) VALUES (:pseudo, :score)
    ON CONFLICT(pseudo) DO UPDATE SET score = MAX(score, excluded.score)
");
$stmt->execute([
    ':pseudo' => $pseudo,
    ':score'  => (int)$score,
]);

echo "Score enregistré pour $pseudo";
?>