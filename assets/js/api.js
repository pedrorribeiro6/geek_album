// assets/js/api.js

const GeekAPI = {
    // Utilitário genérico para chamadas GET
    async get(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Erro na requisição GET:', error);
            return { success: false, message: 'Falha na comunicação com o servidor.' };
        }
    },

    // Utilitário genérico para chamadas POST
    async post(url, data = {}) {
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Erro na requisição POST:', error);
            return { success: false, message: 'Falha na comunicação com o servidor.' };
        }
    },

    // Autenticação
    auth: {
        async login(username, password) {
            return await GeekAPI.post('api/auth.php?action=login', { username, password });
        },
        async register(username, password) {
            return await GeekAPI.post('api/auth.php?action=register', { username, password });
        },
        async checkSession() {
            return await GeekAPI.get('api/auth.php?action=check');
        },
        async logout() {
            return await GeekAPI.get('api/auth.php?action=logout');
        }
    },

    // Álbum
    album: {
        async getCollection() {
            return await GeekAPI.get('api/album.php');
        }
    },

    // Pacotes
    packs: {
        async openPack() {
            return await GeekAPI.post('api/packs.php');
        }
    },

    // Minijogos
    minigames: {
        async claimReward(gameType, score) {
            return await GeekAPI.post('api/minigames.php', { gameType, score });
        }
    },

    // Trocas
    trades: {
        async listOffers() {
            return await GeekAPI.get('api/trades.php');
        },
        async createOffer(senderStickerId, requestedStickerId) {
            return await GeekAPI.post('api/trades.php?action=create', { senderStickerId, requestedStickerId });
        },
        async acceptOffer(tradeId) {
            return await GeekAPI.post(`api/trades.php?action=accept`, { tradeId });
        },
        async cancelOffer(tradeId) {
            return await GeekAPI.post(`api/trades.php?action=cancel`, { tradeId });
        }
    }
};
