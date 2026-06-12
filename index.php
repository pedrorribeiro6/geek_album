<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Geek Album - Colecionador de Figurinhas</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body class="scanlines">

    <!-- ================= SEÇÃO DE AUTENTICAÇÃO (Login / Registro) ================= -->
    <div class="auth-wrapper" id="auth-section">
        <div class="auth-terminal">
            
            <!-- Interface de Login -->
            <div id="login-view">
                <div class="auth-header">
                    <h1 class="auth-logo">Geek Album</h1>
                    <p class="auth-subtitle">Acessar o App</p>
                </div>
                
                <form id="login-form" onsubmit="event.preventDefault(); handleLogin();">
                    <div class="auth-form-group">
                        <label class="auth-label" for="login-username">Identificação do Usuário</label>
                        <div class="auth-input-wrapper">
                            <input class="auth-input" type="text" id="login-username" required autocomplete="off" placeholder="Codinome...">
                        </div>
                    </div>
                    
                    <div class="auth-form-group">
                        <label class="auth-label" for="login-password">Senha de Acesso</label>
                        <div class="auth-input-wrapper">
                            <input class="auth-input" type="password" id="login-password" required placeholder="******">
                        </div>
                    </div>
                    
                    <button type="submit" class="auth-btn">AUTENTICAR</button>
                </form>
                
                <div class="auth-toggle-link">
                    Não tem cadastro? <span onclick="toggleAuthView('register')">Registrar Codinome</span>
                </div>
            </div>

            <!-- Interface de Registro -->
            <div id="register-view" style="display: none;">
                <div class="auth-header">
                    <h1 class="auth-logo">Geek Album</h1>
                    <p class="auth-subtitle">Criar Credenciais</p>
                </div>
                
                <form id="register-form" onsubmit="event.preventDefault(); handleRegister();">
                    <div class="auth-form-group">
                        <label class="auth-label" for="register-username">Novo Codinome</label>
                        <div class="auth-input-wrapper">
                            <input class="auth-input" type="text" id="register-username" required autocomplete="off" placeholder="Mínimo 3 caracteres...">
                        </div>
                    </div>
                    
                    <div class="auth-form-group">
                        <label class="auth-label" for="register-password">Senha de Segurança</label>
                        <div class="auth-input-wrapper">
                            <input class="auth-input" type="password" id="register-password" required placeholder="Mínimo 6 caracteres...">
                        </div>
                    </div>

                    <div class="auth-form-group">
                        <label class="auth-label" for="register-confirm-password">Confirmar Senha</label>
                        <div class="auth-input-wrapper">
                            <input class="auth-input" type="password" id="register-confirm-password" required placeholder="Repita a senha...">
                        </div>
                    </div>
                    
                    <button type="submit" class="auth-btn">REGISTRAR ACESSO</button>
                </form>
                
                <div class="auth-toggle-link">
                    Já possui registro? <span onclick="toggleAuthView('login')">Fazer Login</span>
                </div>
            </div>

        </div>
    </div>

    <!-- ================= CONTÊINER DO APLICATIVO SHELL (SPA) ================= -->
    <div class="app-container" id="app-section">
        
        <!-- Header de Informações HUD -->
        <header class="hud-header">
            <div class="hud-brand">
                <span class="hud-brand-title">GEEK ALBUM DB</span>
                <span class="hud-brand-status">CONECTADO // ONLINE</span>
            </div>
            
            <div class="hud-user-bar">
                <div class="hud-stat-box">
                    <span class="hud-stat-label">Usuário:</span>
                    <span class="hud-stat-value hud-data" id="user-display-name">---</span>
                </div>
                <div class="hud-stat-box">
                    <span class="hud-stat-label">Créditos/Moedas:</span>
                    <span class="hud-stat-value hud-data" id="user-display-coins" style="color: var(--neon-gold);">0</span>
                </div>
                <button class="hud-logout-btn" onclick="handleLogout()">LOGOUT</button>
            </div>
        </header>

        <!-- Navegação / Abas HUD -->
        <nav class="hud-nav">
            <div class="hud-nav-item active" onclick="switchTab('album')">Álbum Geek</div>
            <div class="hud-nav-item" onclick="switchTab('packs')">Abrir Pacotinhos</div>
            <div class="hud-nav-item" onclick="switchTab('minigames')">Minijogos</div>
            <div class="hud-nav-item" onclick="switchTab('trades')">Mural de Trocas</div>
        </nav>

        <!-- Seções de Conteúdo Dinâmico -->
        <main class="hud-content">
            
            <!-- ABA 1: Álbum de Figurinhas -->
            <div id="tab-album" class="tab-section active">
                <div class="hud-panel">
                    <h2>Álbum do Colecionador</h2>
                    <p>Coleção Geek separada por categorias. Clique nas figurinhas para ver os detalhes.</p>
                    <div id="album-sections-container">
                        <!-- Gerado Dinamicamente via JS -->
                    </div>
                </div>
            </div>

            <!-- ABA 2: Abertura de Pacotes -->
            <div id="tab-packs" class="tab-section">
                <div class="hud-panel">
                    <h2>Abertura de Pacotinhos</h2>
                    <p>Cada pacote custa 20 moedas e contém 3 figurinhas surpresa.</p>
                    <!-- Gerado Dinamicamente via JS -->
                </div>
            </div>

            <!-- ABA 3: Minijogos -->
            <div id="tab-minigames" class="tab-section">
                <div class="hud-panel">
                    <h2>Minijogos de Recompensas</h2>
                    <p>Jogue quizzes e encontre pares de cartas para receber moedas extras de colecionador.</p>
                    <!-- Gerado Dinamicamente via JS -->
                </div>
            </div>

            <!-- ABA 4: Trocas -->
            <div id="tab-trades" class="tab-section">
                <div class="hud-panel">
                    <h2>Mercado de Trocas</h2>
                    <p>Publique uma figurinha repetida e encontre ofertas criadas por outros colecionadores.</p>
                    <!-- Gerado Dinamicamente via JS -->
                </div>
            </div>

        </main>

    </div>

    <!-- Alert / Notificações HUD no canto inferior -->
    <div id="hud-alert" class="hud-alert">
        <div class="hud-alert-indicator"></div>
        <span id="hud-alert-text">Alerta de Sistema</span>
    </div>

    <!-- Módulos de Scripts do Cliente -->
    <script src="assets/js/api.js"></script>
    <script src="assets/js/minigames.js"></script>
    <script src="assets/js/main.js"></script>
</body>
</html>
