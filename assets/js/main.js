// assets/js/main.js

// Estado global do aplicativo
let currentUser = null;
let activeTab = 'album';

// Executar ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
    checkSession();
});

// Exibir alertas no painel HUD
function showHUDAlert(message, type = 'info') {
    const alertEl = document.getElementById('hud-alert');
    const alertTextEl = document.getElementById('hud-alert-text');
    
    // Configurar classes de tipo
    alertEl.className = 'hud-alert';
    if (type === 'error') alertEl.classList.add('error');
    if (type === 'success') alertEl.classList.add('success');
    
    alertTextEl.innerText = message;
    
    // Animacão de entrada
    alertEl.classList.add('show');
    
    // Fechar automaticamente após 3.5 segundos
    setTimeout(() => {
        alertEl.classList.remove('show');
    }, 3500);
}

// Checar sessão de usuário ativa no servidor
async function checkSession() {
    const result = await GeekAPI.auth.checkSession();
    if (result.success) {
        onUserAuthenticated(result.user);
    } else {
        onUserLoggedOut();
    }
}

// Alternar entre visões de Login e Cadastro
function toggleAuthView(view) {
    const loginView = document.getElementById('login-view');
    const registerView = document.getElementById('register-view');
    
    if (view === 'register') {
        loginView.style.display = 'none';
        registerView.style.display = 'block';
    } else {
        loginView.style.display = 'block';
        registerView.style.display = 'none';
    }
}

// Lidar com o Login do Usuário
async function handleLogin() {
    const usernameInput = document.getElementById('login-username').value;
    const passwordInput = document.getElementById('login-password').value;
    
    const result = await GeekAPI.auth.login(usernameInput, passwordInput);
    if (result.success) {
        showHUDAlert(result.message, 'success');
        onUserAuthenticated(result.user);
    } else {
        showHUDAlert(result.message, 'error');
    }
}

// Lidar com o Registro do Usuário
async function handleRegister() {
    const usernameInput = document.getElementById('register-username').value;
    const passwordInput = document.getElementById('register-password').value;
    const confirmPasswordInput = document.getElementById('register-confirm-password').value;
    
    if (passwordInput !== confirmPasswordInput) {
        showHUDAlert('As senhas digitadas não conferem.', 'error');
        return;
    }
    
    const result = await GeekAPI.auth.register(usernameInput, passwordInput);
    if (result.success) {
        showHUDAlert(result.message, 'success');
        toggleAuthView('login');
    } else {
        showHUDAlert(result.message, 'error');
    }
}

// Lidar com o Logout do Usuário
async function handleLogout() {
    const result = await GeekAPI.auth.logout();
    if (result.success) {
        showHUDAlert(result.message, 'success');
        onUserLoggedOut();
    }
}

// Ações disparadas quando usuário é autenticado com sucesso
function onUserAuthenticated(user) {
    currentUser = user;
    
    // Atualizar UI do cabeçalho
    document.getElementById('user-display-name').innerText = user.username;
    updateCoinsDisplay(user.coins);
    
    // Ocultar Auth e Exibir Painel do App
    document.getElementById('auth-section').style.display = 'none';
    document.getElementById('app-section').style.display = 'flex';
    
    // Abrir aba padrão
    switchTab(activeTab);
}

// Ações disparadas quando usuário sai ou não tem sessão
function onUserLoggedOut() {
    currentUser = null;
    document.getElementById('app-section').style.display = 'none';
    document.getElementById('auth-section').style.display = 'flex';
}

// Atualizar o contador de moedas na interface
function updateCoinsDisplay(coins) {
    if (currentUser) currentUser.coins = coins;
    document.getElementById('user-display-coins').innerText = coins;
}

// Controlar navegação das abas do aplicativo (SPA)
function switchTab(tabName) {
    activeTab = tabName;
    
    // Atualizar classe ativa nos itens do menu
    const navItems = document.querySelectorAll('.hud-nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    
    // Encontrar item do menu correspondente e ativar
    const activeNavItem = Array.from(navItems).find(item => {
        const text = item.textContent.toLowerCase();
        if (tabName === 'album' && text.includes('álbum')) return true;
        if (tabName === 'packs' && text.includes('pacotes')) return true;
        if (tabName === 'minigames' && text.includes('minijogos')) return true;
        if (tabName === 'trades' && text.includes('trocas')) return true;
        return false;
    });
    
    if (activeNavItem) activeNavItem.classList.add('active');
    
    // Ocultar todas as seções
    const sections = document.querySelectorAll('.tab-section');
    sections.forEach(sec => sec.classList.remove('active'));
    
    // Exibir seção correta
    const activeSection = document.getElementById(`tab-${tabName}`);
    if (activeSection) {
        activeSection.classList.add('active');
    }
    
    // Carregar dados dinamicamente com base na aba ativa
    if (tabName === 'album') loadAlbumData();
    if (tabName === 'packs') renderPacksInterface();
    if (tabName === 'minigames') renderMinigamesInterface();
    if (tabName === 'trades') loadTradesData();
}

// ================= RENDERIZADORES E CARREGADORES (STUBS INICIAIS) =================

// Carregar Dados e Renderizar o Álbum Geek
async function loadAlbumData() {
    const container = document.getElementById('album-sections-container');
    container.innerHTML = '<div class="hud-data" style="color: var(--neon-cyan)">Carregando banco de dados das figurinhas...</div>';
    
    // Chamar API
    const result = await GeekAPI.album.getCollection();
    if (!result.success) {
        container.innerHTML = `<div style="color: var(--neon-red)">Erro ao carregar álbum: ${result.message}</div>`;
        return;
    }
    
    // Limpar container
    container.innerHTML = '';
    
    const categories = {
        games: 'Seção Games',
        movies: 'Seção Filmes',
        animes: 'Seção Animes',
        series: 'Seção Séries'
    };
    
    // Renderizar por Seções
    for (const [key, title] of Object.entries(categories)) {
        const categoryStickers = result.stickers.filter(s => s.category === key);
        
        const sectionDiv = document.createElement('div');
        sectionDiv.className = 'album-category-section';
        sectionDiv.style.marginBottom = '40px';
        
        // Cabeçalho da Seção com Barra Neon
        sectionDiv.innerHTML = `
            <h3 style="border-left: 3px solid var(--neon-cyan); padding-left: 10px; margin-bottom: 20px; color: #ffffff;">${title}</h3>
            <div class="stickers-grid" id="grid-${key}" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 20px;">
            </div>
        `;
        
        container.appendChild(sectionDiv);
        
        const grid = document.getElementById(`grid-${key}`);
        
        categoryStickers.forEach(sticker => {
            const card = document.createElement('div');
            card.className = 'sticker-card';
            card.style.cssText = `
                background-color: var(--bg-surface-header);
                border: 1px solid ${sticker.owned ? `var(--rarity-${sticker.rarity})` : 'var(--border-dim)'};
                padding: 15px;
                text-align: center;
                position: relative;
                min-height: 250px;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                cursor: pointer;
                transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
            `;
            
            // Cantoneiras nos cards obtidos
            if (sticker.owned) {
                card.style.boxShadow = `inset 0 0 10px rgba(0,0,0,0.5)`;
                card.addEventListener('mouseenter', () => {
                    card.style.transform = 'translateY(-5px) scale(1.03)';
                    card.style.borderColor = '#ffffff';
                    card.style.boxShadow = `0 10px 20px rgba(0,0,0,0.6), 0 0 15px var(--rarity-${sticker.rarity})`;
                });
                card.addEventListener('mouseleave', () => {
                    card.style.transform = 'none';
                    card.style.borderColor = `var(--rarity-${sticker.rarity})`;
                    card.style.boxShadow = `inset 0 0 10px rgba(0,0,0,0.5)`;
                });
            } else {
                card.style.opacity = '0.4';
                card.addEventListener('mouseenter', () => {
                    card.style.opacity = '0.7';
                });
                card.addEventListener('mouseleave', () => {
                    card.style.opacity = '0.4';
                });
            }
            
            // Conteúdo do Card
            if (sticker.owned) {
                const quantityBadge = sticker.quantity > 1 ? `<span style="position: absolute; top: -5px; right: -5px; background: var(--neon-gold); color: #000; font-weight: 900; font-size: 0.75rem; padding: 2px 7px; border-radius: 0px; font-family: 'Orbitron', sans-serif;">x${sticker.quantity}</span>` : '';
                const rarityText = sticker.rarity.replace('_', ' ').toUpperCase();
                
                card.innerHTML = `
                    ${quantityBadge}
                    <div style="font-size: 0.65rem; color: var(--rarity-${sticker.rarity}); font-weight: bold; letter-spacing: 1px; font-family: 'Orbitron', sans-serif; margin-bottom: 5px;">${rarityText}</div>
                    <div style="font-weight: 700; font-size: 0.95rem; margin-bottom: 10px; font-family: 'Rajdhani', sans-serif; height: 36px; display: flex; align-items: center; justify-content: center;">${sticker.name}</div>
                    <div style="flex: 1; display: flex; align-items: center; justify-content: center; margin-bottom: 10px;">
                        <span style="font-size: 2rem; color: var(--rarity-${sticker.rarity});">✦</span>
                    </div>
                    <div style="font-size: 0.7rem; color: #94a3b8; font-style: italic; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; line-height: 1.2;">${sticker.description}</div>
                `;
            } else {
                card.innerHTML = `
                    <div style="font-size: 0.65rem; color: #475569; font-family: 'Orbitron', sans-serif;">BLOQUEADO</div>
                    <div style="font-size: 2.2rem; color: #334155; margin: 30px 0;">?</div>
                    <div style="font-size: 0.75rem; color: #475569; font-family: 'Rajdhani', sans-serif;">Figurinha #${sticker.id}</div>
                `;
            }
            
            grid.appendChild(card);
        });
    }
}

// Renderizar aba de Pacotes
function renderPacksInterface() {
    const tabEl = document.getElementById('tab-packs');
    tabEl.innerHTML = `
        <div class="hud-panel">
            <h2>Abertura de Pacotinhos</h2>
            <p style="color: #94a3b8; margin-bottom: 30px;">Cada pacote custa <strong style="color: var(--neon-gold);">20 moedas</strong> e garante <strong style="color: #ffffff;">3 figurinhas aleatórias</strong> para sua coleção.</p>
            
            <div style="display: flex; flex-direction: column; align-items: center; margin: 40px 0;">
                <button class="auth-btn" id="btn-buy-pack" onclick="openPack()" style="max-width: 280px;">ADQUIRIR PACOTE (20 moedas)</button>
                <div id="pack-opening-area" style="display: flex; gap: 20px; justify-content: center; margin-top: 50px; width: 100%; min-height: 250px;">
                    <!-- Cards sorteados vão aparecer aqui -->
                </div>
            </div>
        </div>
    `;
}

// Realizar compra e abertura de pacote
async function openPack() {
    const btn = document.getElementById('btn-buy-pack');
    const area = document.getElementById('pack-opening-area');
    
    if (currentUser.coins < 20) {
        showHUDAlert('Créditos insuficientes para comprar um pacote.', 'error');
        return;
    }
    
    btn.disabled = true;
    btn.innerText = 'PROCESSANDO...';
    area.innerHTML = '<div class="hud-data" style="color: var(--neon-cyan)">Abrindo pacotinho... descriptografando dados...</div>';
    
    const result = await GeekAPI.packs.openPack();
    
    btn.disabled = false;
    btn.innerText = 'ADQUIRIR PACOTE (20 moedas)';
    
    if (!result.success) {
        showHUDAlert(result.message, 'error');
        area.innerHTML = '';
        return;
    }
    
    // Atualizar moedas
    updateCoinsDisplay(result.coins);
    showHUDAlert('Pacote aberto com sucesso!', 'success');
    
    // Exibir cartas sorteadas com animação de flip
    area.innerHTML = '';
    result.stickers.forEach((sticker, index) => {
        const cardContainer = document.createElement('div');
        cardContainer.className = 'flip-card-container';
        cardContainer.style.cssText = `
            width: 190px;
            height: 270px;
            perspective: 1000px;
        `;
        
        const cardInner = document.createElement('div');
        cardInner.className = 'flip-card-inner';
        cardInner.style.cssText = `
            position: relative;
            width: 100%;
            height: 100%;
            text-align: center;
            transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
            transform-style: preserve-3d;
            cursor: pointer;
        `;
        
        // Lado Traseiro do Card (Verso)
        const cardBack = document.createElement('div');
        cardBack.style.cssText = `
            position: absolute;
            width: 100%;
            height: 100%;
            backface-visibility: hidden;
            background: linear-gradient(135deg, #13131a 0%, #0e0e12 100%);
            border: 2px solid var(--neon-cyan);
            box-shadow: var(--glow-cyan);
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            color: var(--neon-cyan);
            font-family: 'Orbitron', sans-serif;
            font-weight: bold;
            font-size: 0.95rem;
        `;
        cardBack.innerHTML = `
            <div style="font-size: 2rem; margin-bottom: 10px;">✦</div>
            <div>GEEK PACK</div>
            <div style="font-size: 0.6rem; color: #475569; margin-top: 10px;">CLIQUE PARA REVELAR</div>
        `;
        
        // Lado Frontal do Card (Frente)
        const cardFront = document.createElement('div');
        const rarityText = sticker.rarity.replace('_', ' ').toUpperCase();
        cardFront.style.cssText = `
            position: absolute;
            width: 100%;
            height: 100%;
            backface-visibility: hidden;
            transform: rotateY(180deg);
            background: var(--bg-surface-header);
            border: 2px solid var(--rarity-${sticker.rarity});
            box-shadow: 0 0 15px rgba(0,0,0,0.5), inset 0 0 10px rgba(0,0,0,0.6);
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            padding: 15px;
            color: #ffffff;
        `;
        cardFront.innerHTML = `
            <div>
                <div style="font-size: 0.6rem; color: var(--rarity-${sticker.rarity}); font-weight: bold; font-family: 'Orbitron', sans-serif; text-transform: uppercase;">${rarityText}</div>
                <div style="font-weight: 700; font-size: 0.9rem; font-family: 'Rajdhani', sans-serif; margin-top: 8px;">${sticker.name}</div>
            </div>
            <div style="font-size: 2rem; color: var(--rarity-${sticker.rarity});">✦</div>
            <div style="font-size: 0.7rem; color: #94a3b8; font-style: italic; overflow: hidden; line-height: 1.2;">${sticker.description}</div>
        `;
        
        cardInner.appendChild(cardBack);
        cardInner.appendChild(cardFront);
        cardContainer.appendChild(cardInner);
        area.appendChild(cardContainer);
        
        // Flip ao clicar
        cardInner.addEventListener('click', () => {
            if (cardInner.style.transform !== 'rotateY(180deg)') {
                cardInner.style.transform = 'rotateY(180deg)';
            }
        });
        
        // Flip automático staggered
        setTimeout(() => {
            cardInner.style.transform = 'rotateY(180deg)';
        }, 300 + (index * 250));
    });
}

// Renderizar aba de Minijogos
function renderMinigamesInterface() {
    const tabEl = document.getElementById('tab-minigames');
    tabEl.innerHTML = `
        <div class="hud-panel">
            <h2>Minijogos Geek</h2>
            <p style="color: #94a3b8; margin-bottom: 30px;">Complete os desafios abaixo para coletar moedas extras. Cada jogo tem um tempo de recarga (cooldown) para evitar fraudes.</p>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px;">
                
                <!-- Card Jogo da Memória -->
                <div class="hud-panel" style="margin-bottom: 0;">
                    <h3 style="color: var(--neon-cyan); margin-bottom: 10px;">Jogo da Memória</h3>
                    <p style="font-size: 0.85rem; color: #94a3b8; margin-bottom: 20px;">Encontre as duplas de símbolos geek no menor tempo possível para ganhar moedas de bônus.</p>
                    <button class="auth-btn" onclick="startMemoryGame()">JOGAR JOGO DA MEMÓRIA</button>
                </div>
                
                <!-- Card Trivia Geek -->
                <div class="hud-panel" style="margin-bottom: 0;">
                    <h3 style="color: var(--neon-cyan); margin-bottom: 10px;">Trivia Geek Quiz</h3>
                    <p style="font-size: 0.85rem; color: #94a3b8; margin-bottom: 20px;">Teste seus conhecimentos em Games, Animes, Séries e Filmes. Responda 5 perguntas.</p>
                    <button class="auth-btn" onclick="startTriviaGame()">JOGAR TRIVIA QUIZ</button>
                </div>
                
            </div>
            
            <!-- Container do Minijogo Ativo -->
            <div id="active-game-area" style="margin-top: 40px; display: none;"></div>
        </div>
    `;
}

// Renderizar aba de Trocas (Mercado)
async function loadTradesData() {
    const tabEl = document.getElementById('tab-trades');
    tabEl.innerHTML = `
        <div class="hud-panel">
            <h2>Mural de Trocas</h2>
            <p style="color: #94a3b8; margin-bottom: 30px;">Ofereça suas figurinhas repetidas e consiga figurinhas que estão faltando no seu álbum.</p>
            
            <div style="display: grid; grid-template-columns: 350px 1fr; gap: 40px;">
                
                <!-- Coluna Esquerda: Anunciar Repetida -->
                <div>
                    <h3 style="border-bottom: 1px solid var(--border-dim); padding-bottom: 10px; margin-bottom: 20px; color: #ffffff;">Anunciar Troca</h3>
                    <form id="create-trade-form" onsubmit="event.preventDefault(); submitTradeOffer();">
                        <div class="auth-form-group">
                            <label class="auth-label" for="trade-offered-sticker">Figurinha que Dou (Sua Repetida)</label>
                            <select class="auth-input" id="trade-offered-sticker" required style="background: var(--bg-surface-header);">
                                <option value="">Carregando repetidas...</option>
                            </select>
                        </div>
                        <div class="auth-form-group">
                            <label class="auth-label" for="trade-requested-sticker">Figurinha que Quero</label>
                            <select class="auth-input" id="trade-requested-sticker" required style="background: var(--bg-surface-header);">
                                <option value="">Carregando catálogo...</option>
                            </select>
                        </div>
                        <button type="submit" class="auth-btn">PUBLICAR OFERTA</button>
                    </form>
                </div>
                
                <!-- Coluna Direita: Lista de Ofertas do Mural -->
                <div>
                    <h3 style="border-bottom: 1px solid var(--border-dim); padding-bottom: 10px; margin-bottom: 20px; color: #ffffff;">Ofertas Ativas</h3>
                    <div id="trades-list-container" style="display: flex; flex-direction: column; gap: 15px;">
                        <div class="hud-data" style="color: var(--neon-cyan)">Carregando ofertas de trocas...</div>
                    </div>
                </div>
                
            </div>
        </div>
    `;
    
    // Preencher os selects e a lista de trocas
    populateTradeFormSelects();
    renderTradesList();
}

// Preencher selects do form de trocas
async function populateTradeFormSelects() {
    const offeredSelect = document.getElementById('trade-offered-sticker');
    const requestedSelect = document.getElementById('trade-requested-sticker');
    
    const albumData = await GeekAPI.album.getCollection();
    if (!albumData.success) return;
    
    // 1. Minhas Repetidas (owned e quantity > 1)
    const duplicates = albumData.stickers.filter(s => s.owned && s.quantity > 1);
    offeredSelect.innerHTML = '<option value="">Selecione uma repetida...</option>';
    duplicates.forEach(s => {
        offeredSelect.innerHTML += `<option value="${s.id}">${s.name} (Raridade: ${s.rarity} | Qtd: ${s.quantity})</option>`;
    });
    
    // 2. Catálogo Inteiro (todos os stickers)
    requestedSelect.innerHTML = '<option value="">Selecione a que você precisa...</option>';
    albumData.stickers.forEach(s => {
        requestedSelect.innerHTML += `<option value="${s.id}">${s.name} [${s.category.toUpperCase()}]</option>`;
    });
}

// Submeter proposta de troca ao backend
async function submitTradeOffer() {
    const offeredStickerId = document.getElementById('trade-offered-sticker').value;
    const requestedStickerId = document.getElementById('trade-requested-sticker').value;
    
    if (!offeredStickerId || !requestedStickerId) {
        showHUDAlert('Preencha os dados do formulário de troca.', 'error');
        return;
    }
    
    if (offeredStickerId === requestedStickerId) {
        showHUDAlert('Você não pode oferecer e pedir a mesma figurinha.', 'error');
        return;
    }
    
    const result = await GeekAPI.trades.createOffer(parseInt(offeredStickerId), parseInt(requestedStickerId));
    if (result.success) {
        showHUDAlert(result.message, 'success');
        loadTradesData(); // Recarregar aba de trocas
    } else {
        showHUDAlert(result.message, 'error');
    }
}

// Listar ofertas de trocas ativas
async function renderTradesList() {
    const container = document.getElementById('trades-list-container');
    const result = await GeekAPI.trades.listOffers();
    
    if (!result.success) {
        container.innerHTML = `<div style="color: var(--neon-red)">Erro ao carregar trocas: ${result.message}</div>`;
        return;
    }
    
    if (result.offers.length === 0) {
        container.innerHTML = '<div style="color: #64748b; font-style: italic;">Nenhuma oferta ativa no mural de trocas. Publique a primeira!</div>';
        return;
    }
    
    container.innerHTML = '';
    result.offers.forEach(offer => {
        const row = document.createElement('div');
        row.className = 'trade-offer-row';
        row.style.cssText = `
            background-color: var(--bg-surface-header);
            border: 1px solid var(--border-dim);
            padding: 15px 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-left: 3px solid ${offer.is_my_offer ? 'var(--neon-green)' : 'var(--neon-cyan)'};
        `;
        
        let actionButton = '';
        if (offer.is_my_offer) {
            actionButton = `<button class="hud-logout-btn" onclick="cancelTradeOffer(${offer.id})">CANCELAR</button>`;
        } else {
            actionButton = `<button class="auth-btn" style="padding: 6px 12px; width: auto;" onclick="acceptTradeOffer(${offer.id})">ACEITAR TROCA</button>`;
        }
        
        row.innerHTML = `
            <div style="flex: 1;">
                <div style="font-size: 0.75rem; color: #64748b; margin-bottom: 5px;">
                    Proprietário: <strong>${offer.username}</strong> ${offer.is_my_offer ? '(Você)' : ''}
                </div>
                <div style="font-family: 'Rajdhani', sans-serif; font-size: 1.05rem; font-weight: bold;">
                    Dá: <span style="color: var(--rarity-${offer.offered_rarity})">${offer.offered_name}</span> 
                    ➔ Recebe: <span style="color: var(--rarity-${offer.requested_rarity})">${offer.requested_name}</span>
                </div>
            </div>
            <div>
                ${actionButton}
            </div>
        `;
        
        container.appendChild(row);
    });
}

// Aceitar troca proposta
async function acceptTradeOffer(tradeId) {
    const result = await GeekAPI.trades.acceptOffer(tradeId);
    if (result.success) {
        showHUDAlert(result.message, 'success');
        loadTradesData();
    } else {
        showHUDAlert(result.message, 'error');
    }
}

// Cancelar minha oferta
async function cancelTradeOffer(tradeId) {
    const result = await GeekAPI.trades.cancelOffer(tradeId);
    if (result.success) {
        showHUDAlert(result.message, 'success');
        loadTradesData();
    } else {
        showHUDAlert(result.message, 'error');
    }
}
