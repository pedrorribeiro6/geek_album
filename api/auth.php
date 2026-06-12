<?php
// api/auth.php
session_start();
require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json');

// Receber dados JSON enviados pelo frontend
$input = json_decode(file_get_contents('php://input'), true);
$action = isset($_GET['action']) ? $_GET['action'] : '';

$db = getDatabaseConnection();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Ação: Registro
    if ($action === 'register') {
        $username = isset($input['username']) ? trim($input['username']) : '';
        $password = isset($input['password']) ? trim($input['password']) : '';

        if (strlen($username) < 3 || strlen($password) < 6) {
            echo json_encode([
                'success' => false,
                'message' => 'O usuário deve ter pelo menos 3 caracteres e a senha pelo menos 6.'
            ]);
            exit;
        }

        // Verificar se usuário já existe
        $stmt = $db->prepare("SELECT id FROM users WHERE username = ?");
        $stmt->execute([$username]);
        if ($stmt->fetch()) {
            echo json_encode([
                'success' => false,
                'message' => 'Este nome de usuário já está sendo utilizado.'
            ]);
            exit;
        }

        // Criptografar senha
        $passwordHash = password_hash($password, PASSWORD_DEFAULT);

        // Inserir usuário com 100 moedas iniciais
        $stmt = $db->prepare("INSERT INTO users (username, password_hash, coins) VALUES (?, ?, 100)");
        if ($stmt->execute([$username, $passwordHash])) {
            echo json_encode([
                'success' => true,
                'message' => 'Cadastro realizado com sucesso! Faça login para começar.'
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Erro ao realizar cadastro no sistema.'
            ]);
        }
        exit;
    }

    // Ação: Login
    if ($action === 'login') {
        $username = isset($input['username']) ? trim($input['username']) : '';
        $password = isset($input['password']) ? trim($input['password']) : '';

        if (empty($username) || empty($password)) {
            echo json_encode([
                'success' => false,
                'message' => 'Preencha todos os campos.'
            ]);
            exit;
        }

        // Buscar usuário
        $stmt = $db->prepare("SELECT * FROM users WHERE username = ?");
        $stmt->execute([$username]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password_hash'])) {
            // Registrar variáveis de sessão
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $user['username'];

            echo json_encode([
                'success' => true,
                'message' => 'Login efetuado com sucesso!',
                'user' => [
                    'username' => $user['username'],
                    'coins' => $user['coins']
                ]
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Usuário ou senha incorretos.'
            ]);
        }
        exit;
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Ação: Checar Sessão Ativa
    if ($action === 'check') {
        if (isset($_SESSION['user_id'])) {
            // Obter moedas atualizadas do banco de dados
            $stmt = $db->prepare("SELECT username, coins FROM users WHERE id = ?");
            $stmt->execute([$_SESSION['user_id']]);
            $user = $stmt->fetch();

            if ($user) {
                echo json_encode([
                    'success' => true,
                    'user' => [
                        'username' => $user['username'],
                        'coins' => $user['coins']
                    ]
                ]);
            } else {
                session_destroy();
                echo json_encode(['success' => false]);
            }
        } else {
            echo json_encode(['success' => false]);
        }
        exit;
    }

    // Ação: Logout
    if ($action === 'logout') {
        session_unset();
        session_destroy();
        echo json_encode([
            'success' => true,
            'message' => 'Desconectado com sucesso!'
        ]);
        exit;
    }
}

// Rota não encontrada ou método inválido
http_response_code(404);
echo json_encode([
    'success' => false,
    'message' => 'Endpoint de autenticação inválido.'
]);
