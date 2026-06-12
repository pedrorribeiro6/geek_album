<?php
// api/packs.php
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
    $packCost = 20;

    // Iniciar Transação de Segurança para garantir débito das moedas e entrega das cartas
    $db->beginTransaction();

    // 1. Checar saldo de moedas do usuário com bloqueio FOR UPDATE para evitar race conditions
    $stmtUser = $db->prepare("SELECT coins FROM users WHERE id = ? FOR UPDATE");
    $stmtUser->execute([$userId]);
    $user = $stmtUser->fetch();

    if (!$user) {
        $db->rollBack();
        echo json_encode(['success' => false, 'message' => 'Usuário inválido.']);
        exit;
    }

    if ($user['coins'] < $packCost) {
        $db->rollBack();
        echo json_encode(['success' => false, 'message' => 'Moedas insuficientes. Custo do pacote: 20 moedas.']);
        exit;
    }

    // 2. Deduzir custo do pacote
    $newCoins = $user['coins'] - $packCost;
    $stmtUpdate = $db->prepare("UPDATE users SET coins = ? WHERE id = ?");
    $stmtUpdate->execute([$newCoins, $userId]);

    // 3. Gerar 3 figurinhas aleatórias baseadas em probabilidade de raridade
    $drawnStickers = [];
    
    for ($i = 0; $i < 3; $i++) {
        $roll = rand(1, 100);
        $targetRarity = 'comum';

        if ($roll <= 50) {
            $targetRarity = 'comum';         // 50% de chance
        } elseif ($roll <= 75) {
            $targetRarity = 'rara';          // 25% de chance
        } elseif ($roll <= 87) {
            $targetRarity = 'super_rara';    // 12% de chance
        } elseif ($roll <= 95) {
            $targetRarity = 'epica';         // 8% de chance
        } elseif ($roll <= 99) {
            $targetRarity = 'mitica';        // 4% de chance
        } else {
            $targetRarity = 'lendaria';      // 1% de chance
        }

        // Buscar uma figurinha aleatória da raridade sorteada no catálogo
        $stmtSticker = $db->prepare("SELECT id, name, category, rarity, description FROM stickers WHERE rarity = ? ORDER BY RAND() LIMIT 1");
        $stmtSticker->execute([$targetRarity]);
        $sticker = $stmtSticker->fetch();

        // Fallback caso não encontre nenhuma daquela raridade (segurança)
        if (!$sticker) {
            $stmtSticker = $db->prepare("SELECT id, name, category, rarity, description FROM stickers ORDER BY RAND() LIMIT 1");
            $stmtSticker->execute();
            $sticker = $stmtSticker->fetch();
        }

        // 4. Salvar figurinha sorteada no inventário do usuário (Adicionar 1 ou incrementar se já existir)
        $stmtInventory = $db->prepare("
            INSERT INTO user_stickers (user_id, sticker_id, quantity) 
            VALUES (?, ?, 1) 
            ON DUPLICATE KEY UPDATE quantity = quantity + 1
        ");
        $stmtInventory->execute([$userId, $sticker['id']]);

        $drawnStickers[] = $sticker;
    }

    // Commitar transação
    $db->commit();

    echo json_encode([
        'success'  => true,
        'coins'    => $newCoins,
        'stickers' => $drawnStickers
    ]);

} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Erro ao processar abertura de pacotinho: ' . $e->getMessage()
    ]);
}
