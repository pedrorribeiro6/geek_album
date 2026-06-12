-- Criar Banco de Dados
CREATE DATABASE IF NOT EXISTS geek_album CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE geek_album;

-- Remover tabelas existentes para reimportação limpa (ordem correta de dependências)
DROP TABLE IF EXISTS minigame_cooldowns;
DROP TABLE IF EXISTS trades;
DROP TABLE IF EXISTS user_stickers;
DROP TABLE IF EXISTS stickers;
DROP TABLE IF EXISTS users;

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

-- Tabela de Figurinhas dos Usuários (Mapeamento N:M)
CREATE TABLE user_stickers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    sticker_id INT NOT NULL,
    quantity INT DEFAULT 1,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (sticker_id) REFERENCES stickers(id) ON DELETE CASCADE,
    UNIQUE KEY uq_user_sticker (user_id, sticker_id)
);

-- Tabela de Trocas (Mercado de Figurinhas Repetidas)
CREATE TABLE trades (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sender_id INT NOT NULL,
    receiver_id INT NULL, -- NULL se for oferta aberta ao mercado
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

-- Carga Inicial das 40 Figurinhas (10 por categoria)

-- 1. SEÇÃO GAMES (10)
INSERT INTO stickers (id, name, category, rarity, image_name, description) VALUES
(1, 'Bloco de Terra', 'games', 'comum', 'game_dirt_block.png', 'O clássico bloco de terra com grama do Minecraft. A base de toda aventura pixelada.'),
(2, 'Fantasma Pac-Man', 'games', 'comum', 'game_pac_ghost.png', 'Blinky, o fantasma vermelho do clássico Pac-Man. Cuidado com as curvas!'),
(3, 'Machado Leviatã', 'games', 'rara', 'game_kratos_axe.png', 'O poderoso machado forjado pelos irmãos Huldra para Kratos. Sinta o frio da batalha.'),
(4, 'Master Sword', 'games', 'super_rara', 'game_master_sword.png', 'A Espada Lendária do Herói do Tempo, capaz de banir o mal da terra de Hyrule.'),
(5, 'Elmo do Master Chief', 'games', 'epica', 'game_halo_helmet.png', 'O icônico capacete Mjolnir VI do soldado John-117 de Halo.'),
(6, 'Praise the Sun', 'games', 'epica', 'game_praise_sun.png', 'A clássica postura de Solaire de Astora em Dark Souls. Louvado seja o Sol!'),
(7, 'Medalhão do Lobo', 'games', 'mitica', 'game_witcher_medallion.png', 'O medalhão de prata da Escola do Lobo de Geralt de Rívia. Ele vibra perto de monstros.'),
(8, 'Vault Boy', 'games', 'mitica', 'game_vault_boy.png', 'A carismática mascote da corporação Vault-Tec de Fallout. Tudo sob controle!'),
(9, 'Portal Gun', 'games', 'lendaria', 'game_portal_gun.png', 'Dispositivo de portais portáteis da Aperture Science. Agora você está pensando com portais!'),
(10, 'Estrela de Ouro', 'games', 'lendaria', 'game_mario_star.png', 'A Super Estrela de Super Mario. Garante invencibilidade e uma música contagiante.');

-- 2. SEÇÃO FILMES (10)
INSERT INTO stickers (id, name, category, rarity, image_name, description) VALUES
(11, 'Olho de Minion', 'movies', 'comum', 'movie_minion_eye.png', 'O óculos de proteção com lente única de um lacaio amarelo hilário.'),
(12, 'Logo do Parque', 'movies', 'comum', 'movie_jurassic_logo.png', 'O esqueleto clássico do T-Rex que definiu a entrada do Jurassic Park.'),
(13, 'Chapéu Fedora', 'movies', 'rara', 'movie_indy_hat.png', 'O clássico chapéu de Indiana Jones que nunca é deixado para trás, não importa o perigo.'),
(14, 'DeLorean DMC-12', 'movies', 'super_rara', 'movie_delorean.png', 'A máquina do tempo sobre rodas movida a capacitor de fluxo de De Volta Para o Futuro.'),
(15, 'Capacete de Darth Vader', 'movies', 'epica', 'movie_vader_helmet.png', 'O imponente capacete preto do Lorde Sombrio dos Sith de Star Wars.'),
(16, 'Pomo de Ouro', 'movies', 'epica', 'movie_golden_snitch.png', 'A veloz e pequena bola dourada de quadribol da franquia Harry Potter.'),
(17, 'O Um Anel', 'movies', 'mitica', 'movie_one_ring.png', 'O Anel Soberano forjado por Sauron na Montanha da Perdição. Um anel para a todos governar.'),
(18, 'Reator Arc', 'movies', 'mitica', 'movie_arc_reactor.png', 'O coração artificial tecnológico que mantém Tony Stark vivo e alimenta a armadura do Homem de Ferro.'),
(19, 'Sabre de Luz', 'movies', 'lendaria', 'movie_lightsaber.png', 'A arma elegante para tempos mais civilizados. Lâmina plasmática azul brilhante.'),
(20, 'Estatueta do Oscar', 'movies', 'lendaria', 'movie_oscar.png', 'O prêmio máximo do cinema mundial. O símbolo do sucesso absoluto nas telas de cinema.');

-- 3. SEÇÃO ANIMES (10)
INSERT INTO stickers (id, name, category, rarity, image_name, description) VALUES
(21, 'Kunai de Konoha', 'animes', 'comum', 'anime_kunai.png', 'Arma básica ninja de arremesso muito utilizada na Vila Oculta da Folha.'),
(22, 'Chapéu de Palha', 'animes', 'comum', 'anime_straw_hat.png', 'O chapéu de palha de Monkey D. Luffy, símbolo de sua promessa e da tripulação pirata.'),
(23, 'Cápsula Hoi-Poi', 'animes', 'rara', 'anime_capsule.png', 'Tecnologia da Corporação Cápsula que encolhe veículos e casas em pequenos objetos.'),
(24, 'Pokébola Clássica', 'animes', 'super_rara', 'anime_pokeball.png', 'O dispositivo esférico perfeito para capturar e treinar criaturas Pokémon.'),
(25, 'Caderno Death Note', 'animes', 'epica', 'anime_death_note.png', 'O caderno da morte derrubado pelo Shinigami Ryuk. De quem será o próximo nome?'),
(26, 'Símbolo Flamel', 'animes', 'epica', 'anime_flamel.png', 'O símbolo alquímico de Edward Elric em Fullmetal Alchemist. A lei da troca equivalente.'),
(27, 'Maçã do Shinigami', 'animes', 'mitica', 'anime_ryuk_apple.png', 'A fruta vermelha e suculenta do mundo dos humanos pela qual Ryuk faria qualquer negócio.'),
(28, 'Esfera de 4 Estrelas', 'animes', 'mitica', 'anime_dragonball_four.png', 'A esfera de dragão mais querida por Goku, herdada de seu avô.'),
(29, 'Raposa de Nove Caudas', 'animes', 'lendaria', 'anime_kurama.png', 'Kurama, a temível e poderosa besta selada dentro de Naruto Uzumaki.'),
(30, 'Unidade EVA-01', 'animes', 'lendaria', 'anime_eva_01.png', 'A icônica unidade de combate biomecânica pilotada por Shinji Ikari em Evangelion.');

-- 4. SEÇÃO SÉRIES (10)
INSERT INTO stickers (id, name, category, rarity, image_name, description) VALUES
(31, 'Placa Bazinga!', 'series', 'comum', 'series_bazinga.png', 'O clássico bordão proferido por Sheldon Cooper em The Big Bang Theory.'),
(32, 'Caneca Dunder Mifflin', 'series', 'comum', 'series_dunder_mifflin.png', 'A caneca de "World''s Best Boss" da famosa empresa de papel de The Office.'),
(33, 'Fenda do Mundo Invertido', 'series', 'rara', 'series_stranger_rift.png', 'O portal vermelho e biológico rasgado na parede de Hawkins em Stranger Things.'),
(34, 'Chapéu Heisenberg', 'series', 'super_rara', 'series_heisenberg_hat.png', 'O chapéu preto de feltro que Walter White assume ao entrar no mundo do crime.'),
(35, 'Violino de Sherlock', 'series', 'epica', 'series_sherlock_violin.png', 'O instrumento de reflexão usado por Sherlock Holmes para organizar seu palácio mental.'),
(36, 'Cabine TARDIS', 'series', 'epica', 'series_tardis.png', 'A famosa máquina de espaço-tempo do Doctor Who, maior por dentro do que por fora.'),
(37, 'Trono de Ferro', 'series', 'mitica', 'series_iron_throne.png', 'O cobiçado trono feito com as espadas dos inimigos rendidos a Aegon, o Conquistador.'),
(38, 'Capacete Mandaloriano', 'series', 'mitica', 'series_mando_helmet.png', 'Capacete de Beskar de Din Djarin. Este é o caminho!'),
(39, 'Moeda do Pentagrama', 'series', 'lendaria', 'series_lucifer_coin.png', 'A moeda especial que permite a entrada e saída do inferno usada por Lucifer Morningstar.'),
(40, 'Grogu (Baby Yoda)', 'series', 'lendaria', 'series_grogu.png', 'A fofa e sensível à força criatura que conquistou o universo de The Mandalorian.');
