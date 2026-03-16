// Gerenciamento de autenticação
class AuthManager {
    constructor() {
        this.init();
    }
    
    init() {
        // Observar mudanças no estado de autenticação
        auth.onAuthStateChanged(user => {
            if (user) {
                this.handleAuthenticatedUser(user);
            } else {
                this.handleUnauthenticatedUser();
            }
        });
    }
    
    handleAuthenticatedUser(user) {
        console.log('Usuário autenticado:', user.uid);
        
        // Verificar tipo de usuário e redirecionar se necessário
        this.checkUserType(user.uid).then(userType => {
            if (userType) {
                this.redirectToUserHome(userType);
            }
        });
    }
    
    handleUnauthenticatedUser() {
        console.log('Usuário não autenticado');
        
        // Verificar se não está em páginas públicas
        const publicPages = ['/', '/index.html', '/cliente/login.html', '/cliente/cadastro.html', 
                           '/entregador/login.html', '/entregador/cadastro.html', '/admin/login.html'];
        const currentPath = window.location.pathname;
        
        if (!publicPages.includes(currentPath) && !currentPath.includes('public')) {
            this.redirectToLogin();
        }
    }
    
    async checkUserType(userId) {
        // Verificar se é cliente
        const userData = await getUserData(userId);
        if (userData.exists()) {
            return 'cliente';
        }
        
        // Verificar se é entregador
        const entregadorData = await getEntregadorData(userId);
        if (entregadorData.exists()) {
            return 'entregador';
        }
        
        // Verificar se é admin
        const adminData = await adminRef.child(userId).once('value');
        if (adminData.exists()) {
            return 'admin';
        }
        
        return null;
    }
    
    redirectToUserHome(userType) {
        const currentPath = window.location.pathname;
        
        switch(userType) {
            case 'cliente':
                if (!currentPath.includes('/cliente/')) {
                    window.location.href = '/cliente/home.html';
                }
                break;
            case 'entregador':
                if (!currentPath.includes('/entregador/')) {
                    window.location.href = '/entregador/dashboard.html';
                }
                break;
            case 'admin':
                if (!currentPath.includes('/admin/')) {
                    window.location.href = '/admin/dashboard.html';
                }
                break;
        }
    }
    
    redirectToLogin() {
        window.location.href = '/index.html';
    }
    
    async login(email, password, userType) {
        try {
            const result = await login(email, password);
            
            // Verificar tipo de usuário
            const type = await this.checkUserType(result.user.uid);
            
            if (type !== userType) {
                await logout();
                throw new Error('Tipo de usuário inválido');
            }
            
            return { success: true, user: result.user };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    async registerCliente(userData) {
        try {
            const result = await register(userData.email, userData.password);
            
            // Salvar dados do cliente
            await saveUserData(result.user.uid, {
                nome: userData.nome,
                telefone: userData.telefone,
                email: userData.email,
                tipo: 'cliente',
                dataCadastro: firebase.database.ServerValue.TIMESTAMP
            });
            
            // Upload da foto se existir
            if (userData.foto) {
                await uploadFile(userData.foto, `users/${result.user.uid}/profile.jpg`);
            }
            
            return { success: true, user: result.user };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    async registerEntregador(userData) {
        try {
            const result = await register(userData.email, userData.password);
            
            // Salvar dados do entregador
            await saveEntregadorData(result.user.uid, {
                nome: userData.nome,
                telefone: userData.telefone,
                email: userData.email,
                documento: userData.documento,
                tipo: 'entregador',
                status: 'offline',
                aprovado: false,
                dataCadastro: firebase.database.ServerValue.TIMESTAMP
            });
            
            // Upload dos documentos
            if (userData.foto) {
                await uploadFile(userData.foto, `entregadores/${result.user.uid}/profile.jpg`);
            }
            
            if (userData.documentoFoto) {
                await uploadFile(userData.documentoFoto, `entregadores/${result.user.uid}/documento.jpg`);
            }
            
            return { success: true, user: result.user };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    logout() {
        return logout();
    }
}

// Inicializar gerenciador de autenticação
const authManager = new AuthManager();