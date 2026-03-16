// Configuração do Firebase
// Substitua com suas próprias credenciais do Firebase
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAjQZQ49t7n0iARnLVm27ASlR7VkOBoFTg",
  authDomain: "caririexpress-644e2.firebaseapp.com",
  projectId: "caririexpress-644e2",
  storageBucket: "caririexpress-644e2.firebasestorage.app",
  messagingSenderId: "902616412160",
  appId: "1:902616412160:web:ab297c6445ecf0483a28e5",
  measurementId: "G-SMZCNZR624"
};
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);

// Serviços do Firebase
const auth = firebase.auth();
const db = firebase.database();
const storage = firebase.storage();

// Referências do banco de dados
const usersRef = db.ref('users');
const entregadoresRef = db.ref('entregadores');
const corridasRef = db.ref('corridas');
const chatsRef = db.ref('chats');
const notificacoesRef = db.ref('notificacoes');
const adminRef = db.ref('admin');
const configuracoesRef = db.ref('configuracoes');

// Utilitários do Firebase
function getCurrentUser() {
    return auth.currentUser;
}

function getUserId() {
    const user = getCurrentUser();
    return user ? user.uid : null;
}

// Funções de autenticação
function login(email, password) {
    return auth.signInWithEmailAndPassword(email, password);
}

function register(email, password) {
    return auth.createUserWithEmailAndPassword(email, password);
}

function logout() {
    return auth.signOut();
}

// Funções de banco de dados
function saveUserData(userId, data) {
    return usersRef.child(userId).set(data);
}

function getUserData(userId) {
    return usersRef.child(userId).once('value');
}

function updateUserData(userId, data) {
    return usersRef.child(userId).update(data);
}

// Funções de armazenamento
function uploadFile(file, path) {
    const ref = storage.ref().child(path);
    return ref.put(file);
}

function getFileUrl(path) {
    return storage.ref().child(path).getDownloadURL();
}

// Funções de chat
function sendMessage(chatId, message) {
    const chatRef = chatsRef.child(chatId).child('messages').push();
    return chatRef.set({
        ...message,
        timestamp: firebase.database.ServerValue.TIMESTAMP
    });
}

function listenMessages(chatId, callback) {
    return chatsRef.child(chatId).child('messages')
        .orderByChild('timestamp')
        .on('value', callback);
}

// Funções de notificação
function sendNotification(userId, notification) {
    return notificacoesRef.child(userId).push().set({
        ...notification,
        timestamp: firebase.database.ServerValue.TIMESTAMP,
        read: false
    });
}

function listenNotifications(userId, callback) {
    return notificacoesRef.child(userId)
        .orderByChild('timestamp')
        .limitToLast(50)
        .on('value', callback);
}

// Funções de corrida
function createCorrida(corridaData) {
    return corridasRef.push().set({
        ...corridaData,
        status: 'pendente',
        timestamp: firebase.database.ServerValue.TIMESTAMP
    });
}

function updateCorrida(corridaId, data) {
    return corridasRef.child(corridaId).update(data);
}

function getCorrida(corridaId) {
    return corridasRef.child(corridaId).once('value');
}

function listenCorridasProximas(lat, lng, radius, callback) {
    // Implementar lógica de geolocalização
    return corridasRef.orderByChild('status').equalTo('pendente').on('value', callback);
}

// Funções de entregador
function saveEntregadorData(entregadorId, data) {
    return entregadoresRef.child(entregadorId).set(data);
}

function getEntregadorData(entregadorId) {
    return entregadoresRef.child(entregadorId).once('value');
}

function updateEntregadorStatus(entregadorId, status) {
    return entregadoresRef.child(entregadorId).child('status').set(status);
}

function updateEntregadorLocation(entregadorId, lat, lng) {
    return entregadoresRef.child(entregadorId).child('location').set({
        lat,
        lng,
        timestamp: firebase.database.ServerValue.TIMESTAMP
    });
}

// Funções de administrador
function getEstatisticas() {
    return Promise.all([
        usersRef.once('value'),
        entregadoresRef.once('value'),
        corridasRef.once('value')
    ]).then(([users, entregadores, corridas]) => {
        return {
            totalUsuarios: users.numChildren(),
            totalEntregadores: entregadores.numChildren(),
            totalCorridas: corridas.numChildren(),
            entregadoresOnline: Object.values(entregadores.val() || {}).filter(e => e.status === 'online').length,
            corridasHoje: Object.values(corridas.val() || {}).filter(c => {
                const data = new Date(c.timestamp);
                const hoje = new Date();
                return data.toDateString() === hoje.toDateString();
            }).length
        };
    });
}

function aprovarEntregador(entregadorId) {
    return entregadoresRef.child(entregadorId).child('aprovado').set(true);
}

function rejeitarEntregador(entregadorId) {
    return entregadoresRef.child(entregadorId).child('aprovado').set(false);
}

function getConfiguracoes() {
    return configuracoesRef.once('value').then(snapshot => snapshot.val() || {});
}

function updateConfiguracoes(config) {
    return configuracoesRef.set(config);
}