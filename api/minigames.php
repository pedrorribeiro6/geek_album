<?php
// api/minigames.php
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

    // Receber os dados do POST
    $input = json_decode(file_get_contents('php://input'), true);
    $gameType = isset($input['gameType']) ? trim($input['gameType']) : '';

    if ($gameType !== 'trivia' && $gameType !== 'memory') {
        echo json_encode([
            'success' => false,
            'message' => 'Tipo de minijogo inválido.'
        ]);
        exit;
    }

    // Definir recompensas e cooldown (ex: 60 segundos)
    $cooldownSeconds = 60;
    $rewardCoins = ($gameType === 'trivia') ? 25 : 15;

    // 1. Checar cooldown existente para o usuário e minijogo
    $stmtCooldown = $db->prepare("SELECT last_played FROM minigame_cooldowns WHERE user_id = ? AND game_type = ?");
    $stmtCooldown->execute([$userId, $gameType]);
    $cooldown = $stmtCooldown->fetch();

    if ($cooldown) {
        $lastPlayedTime = strtotime($cooldown['last_played']);
        $currentTime = time();
        $timeElapsed = $currentTime - $lastPlayedTime;

        if ($timeElapsed < $cooldownSeconds) {
            $secondsRemaining = $cooldownSeconds - $timeElapsed;
            echo json_encode([
                'success' => false,
                'message' => "Dispositivo em cooldown. Aguarde {$secondsRemaining} segundos para descriptografar novas moedas."
            ]);
            exit;
        }
    }

    // 2. Iniciar transação para atualizar o saldo e registrar o cooldown
    $db->beginTransaction();

    // Obter saldo atual do usuário
    $stmtUser = $db->prepare("SELECT coins FROM users WHERE id = ? FOR UPDATE");
    $stmtUser->execute([$userId]);
    $user = $stmtUser->fetch();

    if (!$user) {
        $db->rollBack();
        echo json_encode(['success' => false, 'message' => 'Usuário não localizado.']);
        exit;
    }

    $newCoins = $user['coins'] + $rewardCoins;

    // Atualizar moedas do usuário
    $stmtUpdateUser = $db->prepare("UPDATE users SET coins = ? WHERE id = ?");
    $stmtUpdateUser->execute([$newCoins, $userId]);

    // Registrar/Atualizar cooldown
    $stmtSaveCooldown = $db->prepare("
        INSERT INTO minigame_cooldowns (user_id, game_type, last_played) 
        VALUES (?, ?, CURRENT_TIMESTAMP) 
        ON DUPLICATE KEY UPDATE last_played = CURRENT_TIMESTAMP
    ");
    $stmtSaveCooldown->execute([$userId, $gameType]);

    // Commit
    $db->commit();

    echo json_encode([
        'success' => true,
        'message' => "Desafio concluído! Você coletou +{$rewardCoins} moedas.",
        'coins'   => $newCoins
    ]);

} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Erro ao registrar recompensa do minijogo: ' . $e->getMessage()
    ]);
}
