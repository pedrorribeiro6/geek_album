<?php
// api/trades.php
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
    $action = isset($_GET['action']) ? $_GET['action'] : '';

    // Ação: Listar todas as ofertas pendentes do mural
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $stmt = $db->prepare("
            SELECT t.id, t.sender_id, u.username, t.sender_sticker_id, t.requested_sticker_id,
                   s_offered.name AS offered_name, s_offered.rarity AS offered_rarity,
                   s_req.name AS requested_name, s_req.rarity AS requested_rarity
            FROM trades t
            JOIN users u ON t.sender_id = u.id
            JOIN stickers s_offered ON t.sender_sticker_id = s_offered.id
            JOIN stickers s_req ON t.requested_sticker_id = s_req.id
            WHERE t.status = 'pending'
            ORDER BY t.created_at DESC
        ");
        $stmt->execute();
        $offers = $stmt->fetchAll();

        // Mapear ofertas e sinalizar quais pertencem ao usuário logado
        $mappedOffers = [];
        foreach ($offers as $offer) {
            $mappedOffers[] = [
                'id'                 => $offer['id'],
                'username'           => $offer['username'],
                'is_my_offer'        => ($offer['sender_id'] == $userId),
                'offered_name'       => $offer['offered_name'],
                'offered_rarity'     => $offer['offered_rarity'],
                'requested_name'     => $offer['requested_name'],
                'requested_rarity'   => $offer['requested_rarity']
            ];
        }

        echo json_encode([
            'success' => true,
            'offers'  => $mappedOffers
        ]);
        exit;
    }

    // Requisições POST (criação, aceitação e cancelamento)
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);

        // Sub-ação: Criar Oferta
        if ($action === 'create') {
            $senderStickerId = isset($input['senderStickerId']) ? (int)$input['senderStickerId'] : 0;
            $requestedStickerId = isset($input['requestedStickerId']) ? (int)$input['requestedStickerId'] : 0;

            if ($senderStickerId <= 0 || $requestedStickerId <= 0) {
                echo json_encode(['success' => false, 'message' => 'Seleção de figurinhas inválida.']);
                exit;
            }

            if ($senderStickerId === $requestedStickerId) {
                echo json_encode(['success' => false, 'message' => 'Figurinhas idênticas não são válidas para troca.']);
                exit;
            }

            // Validar se o usuário possui a figurinha oferecida e se ela é repetida (quantity >= 2)
            $stmtCheck = $db->prepare("SELECT quantity FROM user_stickers WHERE user_id = ? AND sticker_id = ?");
            $stmtCheck->execute([$userId, $senderStickerId]);
            $sticker = $stmtCheck->fetch();

            if (!$sticker || $sticker['quantity'] < 2) {
                echo json_encode([
                    'success' => false,
                    'message' => 'Você só pode anunciar figurinhas repetidas (deve manter pelo menos 1 cópia no seu álbum).'
                ]);
                exit;
            }

            // Inserir a proposta
            $stmtInsert = $db->prepare("INSERT INTO trades (sender_id, sender_sticker_id, requested_sticker_id, status) VALUES (?, ?, ?, 'pending')");
            if ($stmtInsert->execute([$userId, $senderStickerId, $requestedStickerId])) {
                echo json_encode(['success' => true, 'message' => 'Oferta publicada no mural com sucesso!']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Erro ao publicar oferta.']);
            }
            exit;
        }

        // Sub-ação: Cancelar Oferta
        if ($action === 'cancel') {
            $tradeId = isset($input['tradeId']) ? (int)$input['tradeId'] : 0;

            $stmtCheck = $db->prepare("SELECT sender_id, status FROM trades WHERE id = ?");
            $stmtCheck->execute([$tradeId]);
            $trade = $stmtCheck->fetch();

            if (!$trade || $trade['sender_id'] != $userId) {
                echo json_encode(['success' => false, 'message' => 'Acesso negado para cancelar esta proposta.']);
                exit;
            }

            if ($trade['status'] !== 'pending') {
                echo json_encode(['success' => false, 'message' => 'Esta oferta já foi finalizada ou cancelada.']);
                exit;
            }

            // Atualizar status para cancelled
            $stmtCancel = $db->prepare("UPDATE trades SET status = 'cancelled' WHERE id = ?");
            if ($stmtCancel->execute([$tradeId])) {
                echo json_encode(['success' => true, 'message' => 'Oferta retirada do mural.']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Erro ao cancelar oferta.']);
            }
            exit;
        }

        // Sub-ação: Aceitar Oferta
        if ($action === 'accept') {
            $tradeId = isset($input['tradeId']) ? (int)$input['tradeId'] : 0;

            // Iniciar Transação Segura para troca direta
            $db->beginTransaction();

            // Buscar proposta com trava FOR UPDATE
            $stmtTrade = $db->prepare("SELECT * FROM trades WHERE id = ? FOR UPDATE");
            $stmtTrade->execute([$tradeId]);
            $trade = $stmtTrade->fetch();

            if (!$trade) {
                $db->rollBack();
                echo json_encode(['success' => false, 'message' => 'Oferta não localizada no mural.']);
                exit;
            }

            if ($trade['status'] !== 'pending') {
                $db->rollBack();
                echo json_encode(['success' => false, 'message' => 'Esta oferta já foi concluída ou cancelada.']);
                exit;
            }

            if ($trade['sender_id'] == $userId) {
                $db->rollBack();
                echo json_encode(['success' => false, 'message' => 'Você não pode aceitar a sua própria oferta.']);
                exit;
            }

            $senderId = $trade['sender_id'];
            $offeredStickerId = $trade['sender_sticker_id'];
            $requestedStickerId = $trade['requested_sticker_id'];

            // 1. Validar se o aceitante (usuário atual) possui a figurinha solicitada (requestedStickerId >= 1)
            $stmtAccepterCheck = $db->prepare("SELECT quantity FROM user_stickers WHERE user_id = ? AND sticker_id = ? FOR UPDATE");
            $stmtAccepterCheck->execute([$userId, $requestedStickerId]);
            $accepterSticker = $stmtAccepterCheck->fetch();

            if (!$accepterSticker || $accepterSticker['quantity'] < 1) {
                $db->rollBack();
                echo json_encode(['success' => false, 'message' => 'Você não possui a figurinha que foi solicitada para esta troca.']);
                exit;
            }

            // 2. Validar se o proponente (sender) ainda possui a figurinha oferecida (quantity >= 2)
            $stmtSenderCheck = $db->prepare("SELECT quantity FROM user_stickers WHERE user_id = ? AND sticker_id = ? FOR UPDATE");
            $stmtSenderCheck->execute([$senderId, $offeredStickerId]);
            $senderSticker = $stmtSenderCheck->fetch();

            if (!$senderSticker || $senderSticker['quantity'] < 2) {
                $db->rollBack();
                echo json_encode([
                    'success' => false,
                    'message' => 'A troca não pôde ser concluída porque o proponente original não possui mais figurinhas repetidas dela.'
                ]);
                exit;
            }

            // 3. Processar a Troca Física:
            
            // A. Decrementar oferecida do Sender
            $stmtDecOfferedSender = $db->prepare("UPDATE user_stickers SET quantity = quantity - 1 WHERE user_id = ? AND sticker_id = ?");
            $stmtDecOfferedSender->execute([$senderId, $offeredStickerId]);

            // B. Incrementar oferecida no Accepter (Insert ou update)
            $stmtIncOfferedAccepter = $db->prepare("
                INSERT INTO user_stickers (user_id, sticker_id, quantity) 
                VALUES (?, ?, 1) 
                ON DUPLICATE KEY UPDATE quantity = quantity + 1
            ");
            $stmtIncOfferedAccepter->execute([$userId, $offeredStickerId]);

            // C. Decrementar solicitada do Accepter
            $stmtDecReqAccepter = $db->prepare("UPDATE user_stickers SET quantity = quantity - 1 WHERE user_id = ? AND sticker_id = ?");
            $stmtDecReqAccepter->execute([$userId, $requestedStickerId]);

            // D. Incrementar solicitada no Sender (Insert ou update)
            $stmtIncReqSender = $db->prepare("
                INSERT INTO user_stickers (user_id, sticker_id, quantity) 
                VALUES (?, ?, 1) 
                ON DUPLICATE KEY UPDATE quantity = quantity + 1
            ");
            $stmtIncReqSender->execute([$senderId, $requestedStickerId]);

            // E. Limpar registros com quantidade zero (caso ocorra)
            $db->exec("DELETE FROM user_stickers WHERE quantity <= 0");

            // F. Atualizar status da troca para accepted
            $stmtFinishTrade = $db->prepare("UPDATE trades SET status = 'accepted', receiver_id = ? WHERE id = ?");
            $stmtFinishTrade->execute([$userId, $tradeId]);

            // Commit final da transação
            $db->commit();

            echo json_encode(['success' => true, 'message' => 'Troca efetuada com sucesso! Verifique seu álbum.']);
            exit;
        }
    }

} catch (Exception $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Erro no processamento da troca: ' . $e->getMessage()
    ]);
}
