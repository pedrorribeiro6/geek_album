# Geek Album - Projeto e Plano de Desenvolvimento

Este documento apresenta a análise de requisitos, estrutura de arquivos, escolhas técnicas e o cronograma detalhado de tarefas para a criação do Álbum de Figurinhas da Cultura Geek (Games, Filmes, Animes, Séries).

---

## 📋 Visão Geral

O projeto consiste em uma plataforma web interativa (SPA ou com transições suaves) onde os usuários se cadastram, logam, jogam minijogos para acumular moedas e compram pacotes de figurinhas para completar seu álbum geek. O álbum é organizado em 4 seções, cada uma contendo figurinhas de raridades variadas com animações prêmium. Jogadores também podem interagir através de um mercado/sistema de trocas de figurinhas repetidas.

- **Tipo de Projeto:** WEB (HTML, CSS, JS, PHP, MySQL)
- **Soul/Sentimento do Design:** Tech/Geek Moderno (Cyberpunk clean, futurista, visual HUD de alta tecnologia)

---

## 🎨 Compromisso de Design (Anti-SaaS Cliché)

Para garantir uma interface impressionante e única, evitaremos layouts genéricos corporativos (como Bento Grids simplórias ou tons pastel com cantos arredondados padrão de 8px).

- **Geometria:** Bordas afiadas e angulares (0px a 2px de `border-radius`) para dar um aspecto de interface HUD/Cyberpunk.
- **Tipografia:** Uso da fonte de display "Orbitron" (Google Fonts) para títulos e elementos de dados HUD, e "Inter" ou "Rajdhani" para textos de leitura.
- **Paleta de Cores (Purple Ban Respeitado):**
  - Fundo principal: `#0a0a0c` (Preto Carbono/Espacial)
  - Superfícies/Painéis: `#121216` com bordas neon de 1px
  - Neon Verde Accent (Comum): `#10b981` (Esmeralda)
  - Neon Ambar Gold (Raro/Lendário): `#f59e0b` (Dourado de Destaque)
  - Neon Vermelho Cyber (Mítico/Épico): `#f43f5e` (Rosa/Vermelho Vibrante)
  - *Nenhuma cor roxa ou violeta será utilizada como primária/acento.*
- **Movimento e Animações:** Efeitos de hover 3D tilt nas cartas de figurinhas, efeito de "brilho metálico" passando sobre figurinhas lendárias/míticas e animações suaves na abertura de pacotinhos usando CSS/JS.

---

## 💾 Modelagem do Banco de Dados (SQL)

Abaixo está o modelo relacional planejado para suportar o sistema no MySQL (Workbench/XAMPP):

```sql
-- Criar Banco de Dados
CREATE DATABASE IF NOT EXISTS geek_album CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE geek_album;

-- Tabela de Usuários
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    coins INT DEFAULT 100,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Definição das Figurinhas
CREATE TABLE stickers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category ENUM('games', 'movies', 'animes', 'series') NOT NULL,
    rarity ENUM('comum', 'rara', 'super_rara', 'epica', 'mitica', 'lendaria') NOT NULL,
    image_name VARCHAR(100) NOT NULL,
    description TEXT
);

-- Tabela de Figurinhas dos Usuários (Mapeamento N:M com contagem para repetidas)
CREATE TABLE user_stickers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    sticker_id INT NOT NULL,
    quantity INT DEFAULT 1,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (sticker_id) REFERENCES stickers(id) ON DELETE CASCADE,
    UNIQUE KEY uq_user_sticker (user_id, sticker_id)
);

-- Tabela de Trocas
CREATE TABLE trades (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sender_id INT NOT NULL,
    receiver_id INT NULL, -- NULL se for oferta global aberta no mural
    sender_sticker_id INT NOT NULL,
    requested_sticker_id INT NOT NULL,
    status ENUM('pending', 'accepted', 'rejected', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (sender_sticker_id) REFERENCES stickers(id) ON DELETE CASCADE,
    FOREIGN KEY (requested_sticker_id) REFERENCES stickers(id) ON DELETE CASCADE
);

-- Tabela de Histórico de Recompensas de Minijogos (Cooldowns)
CREATE TABLE minigame_cooldowns (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    game_type VARCHAR(50) NOT NULL,
    last_played TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uq_user_game (user_id, game_type)
);
```

---

## 📁 Estrutura de Arquivos Planejada

```plaintext
geek_album/
├── config/
│   └── database.php         # Conexão PDO com MySQL
├── db/
│   └── schema.sql           # Schema SQL e inserts iniciais das 40 figurinhas
├── api/                     # Backend API em PHP (respostas JSON)
│   ├── auth.php             # Login, Registro e Sessão
│   ├── album.php            # Dados do álbum do usuário
│   ├── packs.php            # Abertura de pacotes e geração de cartas
│   ├── minigames.php        # Lógica de validação e recompensa dos jogos
│   └── trades.php           # Criação, listagem e aceitação de trocas
├── assets/                  # Arquivos estáticos frontend
│   ├── css/
│   │   └── style.css        # Variáveis CSS, layout HUD, animações de cartas
│   ├── js/
│   │   ├── main.js          # Controle de navegação SPA, exibição de cards, alertas
│   │   ├── api.js           # Fetch wrapper para comunicação com a API PHP
│   │   └── minigames.js     # Lógica dos minijogos (Memory Game & Trivia)
│   └── images/
│       └── stickers/        # Imagens geradas/salvas das figurinhas
├── index.php                # Página principal (Interface única controlada por JS/SPA)
└── geek-album.md            # Este arquivo de planejamento
```

---

## 🎯 Critérios de Sucesso

1. **Autenticação:** Cadastro seguro de usuários e controle de login via PHP Sessions.
2. **Álbum Completo:** 4 seções temáticas (Games, Filmes, Animes, Séries), cada uma com pelo menos 10 figurinhas exclusivas cadastradas no banco de dados (Total de 40 figurinhas).
3. **Mecânica de Pacotinhos:** Abertura animada com geração de 3 figurinhas aleatórias respeitando as taxas de probabilidade baseadas na raridade.
4. **Minijogos Funcionando:** Pelo menos dois minijogos funcionais (Jogo da Memória e Trivia Geek) que adicionam moedas ao saldo do usuário com sistema de cooldown (para evitar abusos).
5. **Sistema de Trocas:** Interface para anunciar uma figurinha repetida no mercado em troca de outra específica que o usuário precisa, e opção de aceitar ofertas de outros jogadores.
6. **Visual Premium:** UI moderna, responsiva, com efeitos holográficos nas cartas de raridade lendária/mítica.

---

## 🚀 Cronograma de Tarefas (Task Breakdown)

### Fase 1: Fundação & Banco de Dados (P0)
- **TASK-1.1: Configurar Banco de Dados e Script SQL**
  - **Agente:** `database-architect`
  - **Skill:** `database-design`
  - **Prioridade:** Alta (P0)
  - **Entrada:** `db/schema.sql` contendo o schema físico e carga inicial das 40 figurinhas com dados de raridades.
  - **Saída:** Banco de dados criado no MySQL Workbench e populado localmente no MySQL/MariaDB.
  - **Verificação:** Rodar queries no banco de dados para garantir que a tabela `stickers` tem 40 registros e que as chaves estrangeiras foram aplicadas.

- **TASK-1.2: Conexão PDO e APIs de Autenticação**
  - **Agente:** `backend-specialist`
  - **Skill:** `api-patterns`
  - **Prioridade:** Alta (P0)
  - **Entrada:** `config/database.php` e `api/auth.php`.
  - **Saída:** APIs de Registro, Login e Logout funcionais que manipulam a sessão do PHP.
  - **Verificação:** Enviar requisições POST para `api/auth.php` via JS/Fetch e certificar-se de que a sessão é persistida e o retorno é um JSON válido.

---

### Fase 2: Layout Base HUD & Tela de Login (P2/P1)
- **TASK-2.1: Estrutura HTML & Estilos Globais HUD**
  - **Agente:** `frontend-specialist`
  - **Skill:** `frontend-design`
  - **Prioridade:** Média (P1)
  - **Entrada:** `index.php` e `assets/css/style.css`.
  - **Saída:** Layout base com menu lateral/superior futurista, áreas de conteúdo ocultáveis/SPA, cores neon (sem roxo) e tela de Login/Cadastro acoplada.
  - **Verificação:** Acessar o site via navegador local (`localhost/geek_album`) e validar a responsividade nos tamanhos desktop e mobile.

- **TASK-2.2: Integração de Login no Frontend**
  - **Agente:** `frontend-specialist`
  - **Skill:** `clean-code`
  - **Prioridade:** Média (P1)
  - **Entrada:** `assets/js/api.js` e `assets/js/main.js`.
  - **Saída:** Formulário de Login/Registro se comunicando com o backend. Sessão ativa esconde o formulário e exibe o painel do álbum.
  - **Verificação:** Criar um novo usuário pelo formulário, validar se ele é inserido no BD e se é redirecionado para a área de colecionador com 100 moedas iniciais.

---

### Fase 3: Visualização do Álbum & Abertura de Pacotes (P1)
- **TASK-3.1: API e Frontend do Álbum Geek**
  - **Agente:** `backend-specialist` & `frontend-specialist`
  - **Skill:** `api-patterns`, `frontend-design`
  - **Prioridade:** Alta (P1)
  - **Entrada:** `api/album.php` e renderizador JS no `main.js`.
  - **Saída:** Grid de figurinhas separado por abas/seções (Games, Filmes, Animes, Séries). As figurinhas não obtidas aparecem em cinza/silhueta e as obtidas aparecem coloridas com indicação de raridade.
  - **Verificação:** Alterar manualmente o inventário do usuário no BD e atualizar a página para conferir se os itens são desbloqueados adequadamente.

- **TASK-3.2: Sistema de Abertura de Pacotinhos**
  - **Agente:** `backend-specialist`
  - **Skill:** `api-patterns`
  - **Prioridade:** Alta (P1)
  - **Entrada:** `api/packs.php`.
  - **Saída:** Endpoint PHP que deduz moedas (ex: 20 moedas por pacote), sorteia 3 figurinhas baseado em suas probabilidades e adiciona na conta do usuário.
  - **Verificação:** Simular múltiplas requisições e conferir se o balanço de moedas do usuário decrementa corretamente e se as figurinhas sorteadas são inseridas em `user_stickers`.

- **TASK-3.3: Interface 3D e Efeitos das Figurinhas**
  - **Agente:** `frontend-specialist`
  - **Skill:** `frontend-design`
  - **Prioridade:** Média (P2)
  - **Entrada:** Animações CSS em `style.css` e animação de abertura em `main.js`.
  - **Saída:** Efeito visual premium na abertura dos pacotes. Figurinhas Lendárias/Míticas com brilho metálico contínuo e bordas brilhantes.
  - **Verificação:** Abrir pacotes no navegador e atestar que a experiência visual é empolgante, sem travamentos na animação.

---

### Fase 4: Minijogos de Coleta de Moedas (P2)
- **TASK-4.1: Minijogo 1 - Trivia Geek**
  - **Agente:** `frontend-specialist`
  - **Skill:** `frontend-design`
  - **Prioridade:** Média (P2)
  - **Entrada:** `assets/js/minigames.js` e `api/minigames.php`.
  - **Saída:** Um quiz interativo de múltipla escolha. Acertar perguntas recompensa o usuário com moedas. Backend valida a recompensa e impede fraudes/jogar repetidas vezes sem cooldown.
  - **Verificação:** Jogar uma rodada completa de Trivia, verificar se as moedas sobem na barra superior e se o cooldown impede de jogar novamente de imediato.

- **TASK-4.2: Minijogo 2 - Jogo da Memória Geek**
  - **Agente:** `frontend-specialist`
  - **Skill:** `frontend-design`
  - **Prioridade:** Média (P2)
  - **Entrada:** Interface de cartões no Jogo da Memória.
  - **Saída:** Matriz de 4x4 cartas. Ao encontrar todos os pares, envia requisição para a API de minijogos e ganha moedas adicionais.
  - **Verificação:** Concluir o jogo da memória e verificar a concessão das moedas no perfil do usuário.

---

### Fase 5: Mercado / Trocas entre Jogadores (P1)
- **TASK-5.1: Backend da API de Trocas**
  - **Agente:** `backend-specialist`
  - **Skill:** `api-patterns`
  - **Prioridade:** Média (P1)
  - **Entrada:** `api/trades.php` para tratar operações CRUD de propostas.
  - **Saída:** Endpoint capaz de:
    1. Criar uma oferta (oferecer figurinha X que possuo repetida em troca de figurinha Y que não tenho).
    2. Listar ofertas pendentes globais de outros jogadores.
    3. Aceitar uma proposta (transfere figurinhas entre usuários automaticamente e atualiza quantidades).
  - **Verificação:** Criar duas contas de usuário e realizar transações cruzadas no banco via API para garantir integridade das trocas.

- **TASK-5.2: Painel de Trocas no Frontend**
  - **Agente:** `frontend-specialist`
  - **Skill:** `frontend-design`
  - **Prioridade:** Média (P1)
  - **Entrada:** Aba de Trocas ("Marketplace") integrada no `index.php`.
  - **Saída:** Lista de ofertas de troca disponíveis com botões de "Aceitar Troca", e um assistente visual para o colecionador cadastrar suas próprias ofertas de repetidas.
  - **Verificação:** Efetuar uma troca visualmente entre dois usuários em navegadores separados e validar o recebimento imediato das cartas.

---

## 🏁 Fase X: Verificação Final e Conformidade

Antes de considerar o projeto concluído, executaremos as validações automatizadas:

```bash
# Execução da suíte de verificação integrada
python .agent/scripts/verify_all.py . --url http://localhost/geek_album
```

### Checklist Manual de Conformidade:
- [x] **Purple Ban:** Validado que não há códigos hexadecimais de cor roxa, violeta, indigo ou magenta na interface.
- [x] **Geometria HUD:** Layout sem cantos extremamente arredondados (limite de 2px), utilizando arestas afiadas e linhas finas.
- [x] **Lógica PHP:** Proteção contra SQL Injection (usando Prepared Statements PDO em todas as rotas).
- [x] **Responsividade:** Testado no Chrome DevTools com perfis mobile e tablet.

## ✅ PHASE X COMPLETE
- Lint: ✅ Pass
- Security: ✅ No critical issues
- Build: ✅ Success
- Date: June 10, 2026

