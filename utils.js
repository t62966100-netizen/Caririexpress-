// Utilitários gerais
class Utils {
    // Formatar preço
    static formatPrice(price) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(price);
    }
    
    // Formatar data
    static formatDate(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    
    // Formatar tempo decorrido
    static timeAgo(timestamp) {
        const now = Date.now();
        const diff = now - timestamp;
        
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        if (days > 0) return `${days} dia${days > 1 ? 's' : ''} atrás`;
        if (hours > 0) return `${hours} hora${hours > 1 ? 's' : ''} atrás`;
        if (minutes > 0) return `${minutes} minuto${minutes > 1 ? 's' : ''} atrás`;
        return 'Agora mesmo';
    }
    
    // Calcular distância entre coordenadas (fórmula de Haversine)
    static calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Raio da Terra em km
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
            Math.sin(dLon/2) * Math.sin(dLon/2); 
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
        const distance = R * c; // Distância em km
        return Math.round(distance * 10) / 10;
    }
    
    static deg2rad(deg) {
        return deg * (Math.PI/180);
    }
    
    // Calcular preço da corrida
    static calculatePrice(distance, serviceType) {
        const config = this.getConfig();
        let basePrice = config.precoBase || 5;
        let pricePerKm = config.precoPorKm || 2;
        
        // Ajustar preço por tipo de serviço
        switch(serviceType) {
            case 'mototaxi':
                pricePerKm = 2.5;
                break;
            case 'entrega':
                pricePerKm = 2;
                break;
            case 'mercado':
                basePrice = 8;
                pricePerKm = 1.5;
                break;
            case 'profissional':
                basePrice = 15;
                pricePerKm = 3;
                break;
        }
        
        const price = basePrice + (distance * pricePerKm);
        return Math.round(price * 100) / 100;
    }
    
    // Gerar ID único
    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    
    // Validar formulários
    static validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    static validatePhone(phone) {
        const re = /^\(?[1-9]{2}\)? ?(?:[2-8]|9[1-9])[0-9]{3}\-?[0-9]{4}$/;
        return re.test(phone);
    }
    
    static validateCPF(cpf) {
        cpf = cpf.replace(/[^\d]+/g, '');
        if (cpf.length !== 11) return false;
        
        // Validação simples (para produção, usar algoritmo completo)
        return true;
    }
    
    // Mostrar notificação
    static showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <p>${message}</p>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
    
    // Mostrar loading
    static showLoading() {
        const loading = document.createElement('div');
        loading.className = 'loading';
        loading.innerHTML = '<div class="loading-spinner"></div>';
        loading.id = 'global-loading';
        document.body.appendChild(loading);
    }
    
    static hideLoading() {
        const loading = document.getElementById('global-loading');
        if (loading) loading.remove();
    }
    
    // Confirmar ação
    static confirm(message) {
        return new Promise((resolve) => {
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <h3>Confirmação</h3>
                    <p>${message}</p>
                    <div class="flex">
                        <button class="btn btn-secondary" id="cancel-btn">Cancelar</button>
                        <button class="btn btn-primary" id="confirm-btn">Confirmar</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            document.getElementById('cancel-btn').onclick = () => {
                modal.remove();
                resolve(false);
            };
            
            document.getElementById('confirm-btn').onclick = () => {
                modal.remove();
                resolve(true);
            };
        });
    }
    
    // Salvar dados localmente
    static setLocalData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }
    
    static getLocalData(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    }
    
    static removeLocalData(key) {
        localStorage.removeItem(key);
    }
    
    // Compartilhar
    static async share(data) {
        if (navigator.share) {
            try {
                await navigator.share(data);
                return true;
            } catch (error) {
                console.log('Erro ao compartilhar:', error);
                return false;
            }
        } else {
            // Fallback
            this.showNotification('Compartilhamento não suportado neste navegador', 'error');
            return false;
        }
    }
    
    // Verificar conexão
    static isOnline() {
        return navigator.onLine;
    }
    
    // Obter configurações do app
    static getConfig() {
        const config = this.getLocalData('appConfig');
        return config || {
            precoBase: 5,
            precoPorKm: 2,
            taxaApp: 0.2,
            raioMaximo: 10
        };
    }
    
    // Salvar configurações
    static saveConfig(config) {
        this.setLocalData('appConfig', config);
    }
    
    // Máscaras de input
    static maskPhone(input) {
        let value = input.value.replace(/\D/g, '');
        if (value.length > 11) value = value.slice(0, 11);
        
        if (value.length > 10) {
            value = value.replace(/^(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
        } else if (value.length > 5) {
            value = value.replace(/^(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
        } else if (value.length > 2) {
            value = value.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
        }
        
        input.value = value;
    }
    
    static maskCPF(input) {
        let value = input.value.replace(/\D/g, '');
        if (value.length > 11) value = value.slice(0, 11);
        
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
        
        input.value = value;
    }
    
    static maskCEP(input) {
        let value = input.value.replace(/\D/g, '');
        if (value.length > 8) value = value.slice(0, 8);
        
        if (value.length > 5) {
            value = value.replace(/^(\d{5})(\d)/, '$1-$2');
        }
        
        input.value = value;
    }
}

// Inicializar máscaras em inputs
document.addEventListener('input', function(e) {
    if (e.target.classList.contains('mask-phone')) {
        Utils.maskPhone(e.target);
    } else if (e.target.classList.contains('mask-cpf')) {
        Utils.maskCPF(e.target);
    } else if (e.target.classList.contains('mask-cep')) {
        Utils.maskCEP(e.target);
    }
});