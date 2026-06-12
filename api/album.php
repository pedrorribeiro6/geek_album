<?php
// api/album.php
session_start();
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    http_response_code(410);
    echo json_encode([
        'success' => false,
        'message' => 'Sessão encerrada. Efetue login novamente.'
    ]);
    exit;
}

try {
    $db = getDatabaseConnection();
    $userId = $_SESSION['user_id'];

    // 1. Buscar todas as figurinhas disponíveis no sistema
    $stmtAll = $db->query("SELECT id, name, category, rarity, image_name, description FROM stickers ORDER BY id ASC");
    $allStickers = $stmtAll->fetchAll();

    // 2. Buscar quais figurinhas o usuário logado possui e a quantidade de cada uma
    $stmtUser = $db->prepare("SELECT sticker_id, quantity FROM user_stickers WHERE user_id = ?");
    $stmtUser->execute([$userId]);
    $userCollectionRaw = $stmtUser->fetchAll();

    // Mapear coleção do usuário por ID de figurinha para acesso rápido O(1)
    $userCollection = [];
    foreach ($userCollectionRaw as $row) {
        $userCollection[$row['sticker_id']] = $row['quantity'];
    }

    // 3. Montar a resposta mesclando os dados
    $mappedStickers = [];
    foreach ($allStickers as $sticker) {
        $stickerId = $sticker['id'];
        $owned = isset($userCollection[$stickerId]);
        $quantity = $owned ? $userCollection[$stickerId] : 0;

        $mappedStickers[] = [
            'id'          => $stickerId,
            'name'        => $sticker['name'],
            'category'    => $sticker['category'],
            'rarity'      => $sticker['rarity'],
            'image_name'  => $sticker['image_name'],
            'description' => $sticker['description'],
            'owned'       => $owned,
            'quantity'    => $quantity
        ];
    }

    echo json_encode([
        'success'  => true,
        'stickers' => $mappedStickers
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Erro ao consultar o banco de dados: ' . $e->getMessage()
    ]);
}
