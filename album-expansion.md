# Álbum Geek - Plano de Expansão do Álbum

Este plano descreve a reestruturação e expansão do Álbum de Figurinhas Geek para incluir 40 conteúdos temáticos (10 por categoria), cada um com 20 figurinhas, mais 20 figurinhas especiais lendárias (Total de 820 figurinhas normais + 20 especiais = 840 figurinhas).

---

## 📋 Visão Geral

Para suportar o volume expandido de figurinhas de maneira performática e limpa, adicionamos uma tabela de hierarquia `contents` ligada a `stickers`. A navegação do álbum na UI passará a contar com sub-seletores dinâmicos (abas de conteúdo) e introduziremos dois tipos de pacotes de figurinhas: Normal (20 moedas) e Especial (80 moedas).

- **Tipo de Projeto:** WEB (HTML, CSS, JS, PHP, MySQL)
- **Soul/Sentimento do Design:** HUD Cyberpunk Clean (Inalterado, mantendo cantos HUD de 2px e Purple Ban).

---

## 🎨 Mudanças de UX/UI Propostas

1. **Navegação do Álbum:**
   - O usuário seleciona a categoria principal (Games, Filmes, Animes, Séries, Especiais).
   - Ao selecionar uma categoria normal (ex: Games), exibiremos uma lista horizontal de botões/abas representando os 10 conteúdos correspondentes (ex: *Hollow Knight*, *Sonic*).
   - Ao clicar no conteúdo, carregamos e exibimos o grid das 20 figurinhas daquele título.
   - A aba "Especiais" exibirá diretamente as 20 figurinhas especiais lendárias sem sub-seleções.
2. **Loja de Pacotes:**
   - Exibição de dois pacotes com artes interativas e preços distintos:
     - **Pacote Normal (20 moedas):** 3 cartas normais (50% Comum, 25% Rara, 12% Super-Rara, 8% Épica, 5% Mítica). Existe uma chance de 2% por carta de ser convertida em uma Especial Lendária.
     - **Pacote Especial (80 moedas):** 3 cartas, sendo **garantida pelo menos 1 Figurinha Especial Lendária** e 2 figurinhas normais aleatórias de maior raridade (Rara a Mítica).

---

## 💾 Nova Modelagem do Banco de Dados (SQL)

```sql
-- Criar tabela de Conteúdos (Sub-categorias)
CREATE TABLE contents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category ENUM('games', 'movies', 'animes', 'series') NOT NULL
);

-- Modificar tabela de stickers para adicionar relacionamento
CREATE TABLE stickers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category ENUM('games', 'movies', 'animes', 'series', 'especiais') NOT NULL,
    content_id INT NULL, -- NULL para figurinhas especiais (diretas da categoria especiais)
    rarity ENUM('comum', 'rara', 'super_rara', 'epica', 'mitica', 'lendaria') NOT NULL,
    image_name VARCHAR(100) NOT NULL,
    description TEXT,
    FOREIGN KEY (content_id) REFERENCES contents(id) ON DELETE CASCADE
);
```

### Distribuição Padrão por Conteúdo (20 figurinhas):
- 10 Figurinhas Comuns (`comum`)
- 4 Figurinhas Raras (`rara`)
- 3 Figurinhas Super-Raras (`super_rara`)
- 2 Figurinhas Épicas (`epica`)
- 1 Figurinha Mítica (`mitica`)
- *Nota: As 20 figurinhas da categoria `especiais` serão todas da raridade `lendaria`.*

---

## 🚀 Cronograma de Tarefas (Task Breakdown)

### Fase 1: Atualização do Banco de Dados (P0)
- **TASK-1.1: Novo Script SQL e Seed Automático de Figurinhas**
  - **Agente:** `database-architect`
  - **Skill:** `database-design`
  - **Prioridade:** Alta (P0)
  - **Entrada:** `db/schema.sql` atualizado com as tabelas `contents` e `stickers`.
  - **Saída:** Banco de dados recriado e populado com os 40 conteúdos oficiais e 840 figurinhas placeholder (ex: "Figurinha #01 - Sonic").
  - **Verificação:** Executar queries de contagem (`SELECT COUNT(*) FROM stickers`) garantindo a contagem exata de 840 figurinhas e 40 conteúdos.

---

### Fase 2: APIs Backend Reestruturadas (P1)
- **TASK-2.1: API do Álbum com Filtros de Conteúdo**
  - **Agente:** `backend-specialist`
  - **Skill:** `api-patterns`
  - **Prioridade:** Alta (P1)
  - **Entrada:** `api/album.php`.
  - **Saída:** Endpoint que aceita parâmetros de requisição (ex: `action=contents` para listar conteúdos, ou `content_id=X` para carregar as figurinhas daquele conteúdo de forma fracionada).
  - **Verificação:** Fazer requisição via navegador e checar se o retorno JSON lista os conteúdos corretos de cada seção.

- **TASK-2.2: Lógica de Pacote Normal e Especial**
  - **Agente:** `backend-specialist`
  - **Skill:** `api-patterns`
  - **Prioridade:** Alta (P1)
  - **Entrada:** `api/packs.php`.
  - **Saída:** Endpoint que aceita tipo de pacote no POST (`packType: 'normal'` ou `'special'`). Valida moedas correspondentes (20 ou 80) e executa o algoritmo de sorteio transacional com as novas probabilidades e garantias.
  - **Verificação:** Testar requisições simuladas para abertura do Pacote Especial e atestar a presença garantida de uma carta Lendária Especial.

---

### Fase 3: Frontend Dinâmico HUD (P1/P2)
- **TASK-3.1: Interface SPA de Abas e Sub-abas**
  - **Agente:** `frontend-specialist`
  - **Skill:** `frontend-design`
  - **Prioridade:** Alta (P1)
  - **Entrada:** `index.php` e modificações no `assets/js/main.js`.
  - **Saída:** Seção do álbum com botões de categoria e sub-menu para os 10 conteúdos da categoria ativa. A grade renderiza apenas as 20 figurinhas do conteúdo selecionado.
  - **Verificação:** Clicar entre diferentes conteúdos e conferir se os dados e silhuetas carregam instantaneamente sem recarregar a página.

- **TASK-3.2: Loja com Escolha de Pacotes**
  - **Agente:** `frontend-specialist`
  - **Skill:** `frontend-design`
  - **Prioridade:** Média (P1)
  - **Entrada:** Interface da aba de pacotes no `index.php` e `main.js`.
  - **Saída:** Renderização de dois pacotes com preços distintos. Lógica integrada ao backend passando o tipo correto de pacote comprado.
  - **Verificação:** Comprar ambos os tipos de pacotes e verificar se a interface renderiza as cartas corretamente com seus novos limites de moedas.

---

## 🏁 Fase X: Validação Final

- [ ] Executar suíte de verificação integrada (`python .agent/scripts/checklist.py .`).
- [ ] Checar visualmente a consistência do layout HUD responsivo e sem cores roxas banidas.
