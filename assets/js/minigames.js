// assets/js/minigames.js

// Banco de Dados de Perguntas da Trivia Geek
const TRIVIA_QUESTIONS = [
    { q: "Qual é a espada que Link usa na franquia The Legend of Zelda?", a: ["Master Sword", "Buster Sword", "Leviathan Axe", "Frostmourne"], c: 0 },
    { q: "Quem é o pirata protagonista do anime One Piece?", a: ["Zoro", "Luffy", "Sanji", "Naruto"], c: 1 },
    { q: "Na série Breaking Bad, qual é o codinome de Walter White?", a: ["Capitão Cook", "Jesse Pinkman", "Heisenberg", "Gus Fring"], c: 2 },
    { q: "Em qual franquia de ficção científica encontramos a TARDIS?", a: ["Star Wars", "Doctor Who", "Star Trek", "Battlestar Galactica"], c: 1 },
    { q: "Qual o reator que dá energia ao peito do Homem de Ferro?", a: ["Reator Arc", "Reator de Fusão", "Célula de Dobra", "Bateria Vibranium"], c: 0 },
    { q: "Qual o nome da raposa de nove caudas selada em Naruto?", a: ["Shukaku", "Kurama", "Gyuki", "Matatabi"], c: 1 },
    { q: "Qual é o nome do caçador de monstros em The Witcher?", a: ["Kratos", "Geralt de Rívia", "Ezio Auditore", "Arthur Morgan"], c: 1 },
    { q: "Qual série retrata um escritório de papelaria em Scranton, Pensilvânia?", a: ["Friends", "The Office", "Brooklyn Nine-Nine", "Parks and Recreation"], c: 1 },
    { q: "O anel que governa a Terra Média foi forjado em qual montanha?", a: ["Montanha Solitária", "Montanha da Perdição", "Montanhas Sombrias", "Caradhras"], c: 1 },
    { q: "Qual o robô biomecânico pilotado por Shinji Ikari?", a: ["Gundam RX-78", "EVA-01", "Megatron", "Optimus Prime"], c: 1 },
    { q: "Quem diz a famosa frase 'Bazinga!' na TV?", a: ["Sheldon Cooper", "Barney Stinson", "Joey Tribbiani", "Michael Scott"], c: 0 },
    { q: "Que objeto Harry Potter deve capturar jogando quadribol?", a: ["Balaço", "Goles", "Pomo de Ouro", "Taça Tribruxo"], c: 2 },
    { q: "No jogo Portal, qual empresa criou a Portal Gun?", a: ["Black Mesa", "Aperture Science", "Abstergo", "Umbrella Corp"], c: 1 },
    { q: "Qual o nome do protagonista de The Mandalorian?", a: ["Moff Gideon", "Din Djarin", "Boba Fett", "Grogu"], c: 1 },
    { q: "Qual o jogo de blocos mais vendido da história?", a: ["Tetris", "GTA V", "Minecraft", "Roblox"], c: 2 }
];

// Iniciar Minijogo: Trivia Quiz
function startTriviaGame() {
    const area = document.getElementById('active-game-area');
    area.style.display = 'block';
    area.innerHTML = '';
    
    // Sortear 5 perguntas aleatórias
    const questions = [...TRIVIA_QUESTIONS].sort(() => 0.5 - Math.random()).slice(0, 5);
    let currentQuestionIndex = 0;
    let correctAnswers = 0;

    function renderQuestion() {
        if (currentQuestionIndex >= 5) {
            finishTrivia();
            return;
        }

        const currentQ = questions[currentQuestionIndex];
        area.innerHTML = `
            <div class="hud-panel" style="border-color: var(--neon-cyan); max-width: 600px; margin: 0 auto;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 20px; font-size: 0.8rem; color: var(--neon-cyan); font-family: 'Orbitron', sans-serif;">
                    <span>TRIVIA GEEK QUIZ</span>
                    <span>PERGUNTA ${currentQuestionIndex + 1} DE 5</span>
                </div>
                <h3 style="margin-bottom: 25px; line-height: 1.4; letter-spacing: 0.5px; text-transform: none; font-family: 'Inter', sans-serif; font-weight: 600;">
                    ${currentQ.q}
                </h3>
                <div id="trivia-options-grid" style="display: grid; grid-template-columns: 1fr; gap: 15px;">
                    ${currentQ.a.map((option, idx) => `
                        <button class="auth-btn" style="text-align: left; padding: 12px 20px; text-transform: none; font-family: 'Inter', sans-serif; font-size: 0.9rem; letter-spacing: 0px;" onclick="selectTriviaOption(${idx}, ${currentQ.c})">
                            ${idx + 1}. ${option}
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // Lidar com seleção de opção
    window.selectTriviaOption = (selectedIndex, correctIndex) => {
        const buttons = document.querySelectorAll('#trivia-options-grid button');
        
        // Bloquear novas seleções
        buttons.forEach((btn, idx) => {
            btn.onclick = null; // desativar cliques
            if (idx === correctIndex) {
                btn.style.borderColor = 'var(--neon-green)';
                btn.style.background = 'rgba(16, 185, 129, 0.15)';
            } else if (idx === selectedIndex) {
                btn.style.borderColor = 'var(--neon-red)';
                btn.style.background = 'rgba(244, 63, 94, 0.15)';
            }
        });

        if (selectedIndex === correctIndex) {
            correctAnswers++;
        }

        setTimeout(() => {
            currentQuestionIndex++;
            renderQuestion();
        }, 1500);
    };

    // Finalizar o jogo da Trivia e enviar recompensa se aprovado
    async function finishTrivia() {
        area.innerHTML = '<div class="hud-data" style="color: var(--neon-cyan); text-align: center;">Avaliando acertos e creditando moedas...</div>';
        
        if (correctAnswers >= 3) {
            const result = await GeekAPI.minigames.claimReward('trivia', correctAnswers);
            if (result.success) {
                showHUDAlert(result.message, 'success');
                updateCoinsDisplay(result.coins);
                area.innerHTML = `
                    <div class="hud-panel" style="border-color: var(--neon-green); max-width: 500px; margin: 0 auto; text-align: center;">
                        <h3 style="color: var(--neon-green); margin-bottom: 15px;">Acesso Concedido!</h3>
                        <p style="margin-bottom: 20px;">Você acertou <strong>${correctAnswers} de 5</strong> perguntas da Trivia Geek.</p>
                        <div style="font-size: 2.5rem; color: var(--neon-gold); margin-bottom: 20px;">+25 Moedas</div>
                        <button class="auth-btn" style="width: auto; padding: 10px 25px;" onclick="closeGameArea()">FECHAR TERMINAL</button>
                    </div>
                `;
            } else {
                showHUDAlert(result.message, 'error');
                area.innerHTML = `
                    <div class="hud-panel" style="border-color: var(--neon-red); max-width: 500px; margin: 0 auto; text-align: center;">
                        <h3 style="color: var(--neon-red); margin-bottom: 15px;">Limite Excedido</h3>
                        <p style="margin-bottom: 20px;">${result.message}</p>
                        <button class="auth-btn" style="width: auto; padding: 10px 25px;" onclick="closeGameArea()">FECHAR</button>
                    </div>
                `;
            }
        } else {
            area.innerHTML = `
                <div class="hud-panel" style="border-color: var(--neon-red); max-width: 500px; margin: 0 auto; text-align: center;">
                    <h3 style="color: var(--neon-red); margin-bottom: 15px;">Falha de Autenticação</h3>
                    <p style="margin-bottom: 20px;">Você acertou apenas <strong>${correctAnswers} de 5</strong>. É necessário pelo menos 3 acertos para descriptografar a recompensa.</p>
                    <button class="auth-btn" style="width: auto; padding: 10px 25px; margin-right: 15px;" onclick="startTriviaGame()">TENTAR NOVAMENTE</button>
                    <button class="auth-btn" style="width: auto; padding: 10px 25px;" onclick="closeGameArea()">SAIR</button>
                </div>
            `;
        }
    }

    renderQuestion();
}

// Iniciar Minijogo: Jogo da Memória
function startMemoryGame() {
    const area = document.getElementById('active-game-area');
    area.style.display = 'block';
    area.innerHTML = '';

    // Símbolos Geek para pareamento (8 pares = 16 cartas)
    const symbols = ['🎮', '🎬', '🐉', '⚔️', '🚀', '🪄', '🤖', '🍿'];
    const cardsDeck = [...symbols, ...symbols].sort(() => 0.5 - Math.random());
    
    let flippedCards = [];
    let matchedPairs = 0;
    let isWaiting = false;

    area.innerHTML = `
        <div class="hud-panel" style="border-color: var(--neon-cyan); max-width: 500px; margin: 0 auto; text-align: center;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 20px; font-size: 0.8rem; color: var(--neon-cyan); font-family: 'Orbitron', sans-serif;">
                <span>JOGO DA MEMÓRIA GEEK</span>
                <span id="pairs-tracker">PARES: 0 DE 8</span>
            </div>
            
            <div id="memory-grid" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 25px 0;">
                ${cardsDeck.map((symbol, idx) => `
                    <div class="memory-card" data-index="${idx}" data-symbol="${symbol}" style="
                        background-color: var(--bg-surface-header);
                        border: 1px solid var(--border-dim);
                        height: 90px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 2.2rem;
                        cursor: pointer;
                        user-select: none;
                        transition: all 0.25s ease;
                        color: transparent;
                    " onclick="flipMemoryCard(${idx})">?</div>
                `).join('')}
            </div>
        </div>
    `;

    window.flipMemoryCard = async (index) => {
        if (isWaiting) return;
        
        const card = document.querySelector(`.memory-card[data-index="${index}"]`);
        
        // Evitar clicar no mesmo cartão já revelado
        if (card.style.color !== 'transparent' || flippedCards.some(c => c.index === index)) {
            return;
        }

        // Revelar símbolo
        card.style.color = '#ffffff';
        card.style.borderColor = 'var(--neon-cyan)';
        card.style.boxShadow = 'var(--glow-cyan)';
        card.textContent = card.dataset.symbol;

        flippedCards.push({ index, symbol: card.dataset.symbol, element: card });

        if (flippedCards.length === 2) {
            isWaiting = true;
            const card1 = flippedCards[0];
            const card2 = flippedCards[1];

            if (card1.symbol === card2.symbol) {
                // Par idêntico
                card1.element.style.borderColor = 'var(--neon-green)';
                card1.element.style.boxShadow = '0 0 10px rgba(16, 185, 129, 0.3)';
                card2.element.style.borderColor = 'var(--neon-green)';
                card2.element.style.boxShadow = '0 0 10px rgba(16, 185, 129, 0.3)';
                
                matchedPairs++;
                document.getElementById('pairs-tracker').innerText = `PARES: ${matchedPairs} DE 8`;
                flippedCards = [];
                isWaiting = false;

                if (matchedPairs === 8) {
                    setTimeout(finishMemory, 800);
                }
            } else {
                // Par incorreto - desvirar após 1 segundo
                setTimeout(() => {
                    card1.element.style.color = 'transparent';
                    card1.element.style.borderColor = 'var(--border-dim)';
                    card1.element.style.boxShadow = 'none';
                    card1.element.textContent = '?';
                    
                    card2.element.style.color = 'transparent';
                    card2.element.style.borderColor = 'var(--border-dim)';
                    card2.element.style.boxShadow = 'none';
                    card2.element.textContent = '?';
                    
                    flippedCards = [];
                    isWaiting = false;
                }, 1000);
            }
        }
    };

    // Finalizar jogo da memória e computar moedas
    async function finishMemory() {
        area.innerHTML = '<div class="hud-data" style="color: var(--neon-cyan); text-align: center;">Computando pares concluídos...</div>';
        
        const result = await GeekAPI.minigames.claimReward('memory', 8);
        if (result.success) {
            showHUDAlert(result.message, 'success');
            updateCoinsDisplay(result.coins);
            area.innerHTML = `
                <div class="hud-panel" style="border-color: var(--neon-green); max-width: 500px; margin: 0 auto; text-align: center;">
                    <h3 style="color: var(--neon-green); margin-bottom: 15px;">Parabéns!</h3>
                    <p style="margin-bottom: 20px;">Você encontrou todas as combinações do Jogo da Memória.</p>
                    <div style="font-size: 2.5rem; color: var(--neon-gold); margin-bottom: 20px;">+15 Moedas</div>
                    <button class="auth-btn" style="width: auto; padding: 10px 25px;" onclick="closeGameArea()">FECHAR TERMINAL</button>
                </div>
            `;
        } else {
            showHUDAlert(result.message, 'error');
            area.innerHTML = `
                <div class="hud-panel" style="border-color: var(--neon-red); max-width: 500px; margin: 0 auto; text-align: center;">
                    <h3 style="color: var(--neon-red); margin-bottom: 15px;">Limite Excedido</h3>
                    <p style="margin-bottom: 20px;">${result.message}</p>
                    <button class="auth-btn" style="width: auto; padding: 10px 25px;" onclick="closeGameArea()">FECHAR</button>
                </div>
            `;
        }
    }
}

// Fechar área do minijogo ativo
function closeGameArea() {
    const area = document.getElementById('active-game-area');
    area.innerHTML = '';
    area.style.display = 'none';
}
