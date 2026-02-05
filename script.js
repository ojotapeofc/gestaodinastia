// ============================================
// SISTEMA GESTÃO DA DINASTIA - script.js
// ============================================

// DADOS INICIAIS DO SISTEMA
function initializeData() {
    if (!localStorage.getItem('gestaoDinastia_initialized')) {
        console.log('Inicializando dados do sistema...');
        
        // USUÁRIO ADMIN PADRÃO
        const adminUser = {
            id: 1,
            nome: "Administrador",
            usuario: "mccall2013",
            senha: "mccall2013",
            tipo: "admin",
            dataRegistro: new Date().toISOString(),
            cargo: "Dono"
        };
        
        // MEMBRO DE EXEMPLO
        const exemploUser = {
            id: 2,
            nome: "João Silva",
            usuario: "1234567",
            senha: "senha123",
            tipo: "membro",
            dataRegistro: new Date().toISOString(),
            cargo: "Membro"
        };
        
        // ITENS INICIAIS
        const initialItems = [
            {
                id: 1,
                nome: "Doce",
                categoria: "Alimentos",
                quantidade: 50,
                unidade: "unidade",
                foto: null,
                criadoPor: "admin",
                dataCriacao: new Date().toISOString()
            },
            {
                id: 2,
                nome: "Frutas",
                categoria: "Alimentos",
                quantidade: 30,
                unidade: "kg",
                foto: null,
                criadoPor: "admin",
                dataCriacao: new Date().toISOString()
            },
            {
                id: 3,
                nome: "Arroz",
                categoria: "Alimentos",
                quantidade: 15,
                unidade: "kg",
                foto: null,
                criadoPor: "admin",
                dataCriacao: new Date().toISOString()
            },
            {
                id: 4,
                nome: "Feijão",
                categoria: "Alimentos",
                quantidade: 10,
                unidade: "kg",
                foto: null,
                criadoPor: "admin",
                dataCriacao: new Date().toISOString()
            }
        ];
        
        // MOVIMENTAÇÕES DE EXEMPLO
        const initialMovements = [
            {
                id: 1,
                tipo: "deposito",
                itemId: 1,
                itemNome: "Doce",
                quantidade: 10,
                usuarioId: 2,
                usuarioNome: "João Silva",
                usuarioLogin: "1234567",
                data: new Date().toISOString(),
                observacao: "Depósito inicial"
            },
            {
                id: 2,
                tipo: "retirada",
                itemId: 2,
                itemNome: "Frutas",
                quantidade: 5,
                usuarioId: 2,
                usuarioNome: "João Silva",
                usuarioLogin: "1234567",
                data: new Date().toISOString(),
                observacao: "Retirada para evento"
            }
        ];
        
        // SALVAR TUDO NO LOCALSTORAGE
        localStorage.setItem('users', JSON.stringify([adminUser, exemploUser]));
        localStorage.setItem('items', JSON.stringify(initialItems));
        localStorage.setItem('movements', JSON.stringify(initialMovements));
        localStorage.setItem('gestaoDinastia_initialized', 'true');
        
        console.log('Dados inicializados com sucesso!');
    }
}

// ============================================
// FUNÇÕES DE AUTENTICAÇÃO
// ============================================

function register() {
    const name = document.getElementById('register-name')?.value.trim();
    const user = document.getElementById('register-user')?.value.trim();
    const password = document.getElementById('register-password')?.value;
    const confirmPassword = document.getElementById('confirm-password')?.value;
    
    if (!name || !user || !password || !confirmPassword) {
        showMessage('Preencha todos os campos!', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showMessage('As senhas não coincidem!', 'error');
        return;
    }
    
    if (user.length < 4) {
        showMessage('Passaporte deve ter pelo menos 4 caracteres!', 'error');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    if (users.find(u => u.usuario === user)) {
        showMessage('Este passaporte já está registrado!', 'error');
        return;
    }
    
    const newUser = {
        id: users.length + 1,
        nome: name,
        usuario: user,
        senha: password,
        tipo: "membro",
        dataRegistro: new Date().toISOString(),
        cargo: "Membro"
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    showMessage('Conta criada com sucesso! Agora faça login.', 'success');
    
    // Limpar formulário
    if (document.getElementById('register-name')) {
        document.getElementById('register-name').value = '';
        document.getElementById('register-user').value = '';
        document.getElementById('register-password').value = '';
        document.getElementById('confirm-password').value = '';
    }
    
    setTimeout(() => showForm('login'), 1500);
}

function login() {
    const user = document.getElementById('login-user')?.value.trim();
    const password = document.getElementById('login-password')?.value;
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const foundUser = users.find(u => u.usuario === user && u.senha === password);
    
    if (foundUser) {
        sessionStorage.setItem('currentUser', JSON.stringify(foundUser));
        
        if (foundUser.tipo === 'admin') {
            window.location.href = 'admin.html';
        } else {
            window.location.href = 'membro.html';
        }
    } else {
        showMessage('Usuário ou senha incorretos!', 'error');
    }
}

function adminLogin() {
    const user = document.getElementById('admin-user')?.value.trim();
    const password = document.getElementById('admin-password')?.value;
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const foundUser = users.find(u => u.usuario === user && u.senha === password && u.tipo === 'admin');
    
    if (foundUser) {
        sessionStorage.setItem('currentUser', JSON.stringify(foundUser));
        window.location.href = 'admin.html';
    } else {
        showMessage('Credenciais administrativas incorretas!', 'error');
    }
}

function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// ============================================
// FUNÇÕES DO PAINEL ADMIN
// ============================================

function loadAdminDashboard() {
    const user = getCurrentUser();
    if (!user || user.tipo !== 'admin') {
        window.location.href = 'index.html';
        return;
    }
    
    document.getElementById('adminName').textContent = user.nome;
    document.getElementById('adminPassport').textContent = `#${user.usuario}`;
    
    loadEstoque();
    loadMovements();
    loadItemsForManagement();
    loadUsersForManagement();
}

function loadEstoque() {
    const items = JSON.parse(localStorage.getItem('items') || '[]');
    const container = document.getElementById('estoqueContainer');
    
    if (!container) return;
    
    if (items.length === 0) {
        container.innerHTML = '<div class="message info">Nenhum item cadastrado ainda.</div>';
        return;
    }
    
    let html = '<div class="items-grid">';
    
    items.forEach(item => {
        html += `
            <div class="item-card">
                <div class="item-image">
                    ${item.foto ? 
                        `<img src="${item.foto}" alt="${item.nome}" style="width:100%;height:100%;border-radius:10px;object-fit:cover;">` : 
                        `<i class="fas fa-box"></i>`
                    }
                </div>
                <div class="item-name">${item.nome}</div>
                <div class="item-category">${item.categoria}</div>
                <div class="item-quantity">${item.quantidade}</div>
                <div class="item-unit">${item.unidade}</div>
                <button class="btn btn-primary" style="margin-top:10px;padding:8px 15px;" onclick="editItem(${item.id})">
                    <i class="fas fa-edit"></i> Editar
                </button>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

function loadMovements() {
    const movements = JSON.parse(localStorage.getItem('movements') || '[]');
    const container = document.getElementById('movementsContainer');
    
    if (!container) return;
    
    if (movements.length === 0) {
        container.innerHTML = '<div class="message info">Nenhuma movimentação registrada.</div>';
        return;
    }
    
    let html = '<table>';
    html += `
        <thead>
            <tr>
                <th>Data</th>
                <th>Usuário</th>
                <th>Tipo</th>
                <th>Item</th>
                <th>Quantidade</th>
                <th>Observação</th>
            </tr>
        </thead>
        <tbody>
    `;
    
    // Ordenar por data (mais recente primeiro)
    movements.sort((a, b) => new Date(b.data) - new Date(a.data));
    
    movements.forEach(mov => {
        const date = new Date(mov.data);
        const tipoClass = mov.tipo === 'deposito' ? 'badge-success' : 'badge-danger';
        const tipoText = mov.tipo === 'deposito' ? 'Depósito' : 'Retirada';
        
        html += `
            <tr>
                <td>${date.toLocaleDateString()} ${date.toLocaleTimeString()}</td>
                <td><strong>${mov.usuarioNome}#${mov.usuarioLogin}</strong></td>
                <td><span class="badge ${tipoClass}">${tipoText}</span></td>
                <td>${mov.itemNome}</td>
                <td>${mov.quantidade}</td>
                <td>${mov.observacao || '-'}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

function loadItemsForManagement() {
    const items = JSON.parse(localStorage.getItem('items') || '[]');
    const container = document.getElementById('itemsManagementContainer');
    
    if (!container) return;
    
    if (items.length === 0) {
        container.innerHTML = '<div class="message info">Nenhum item cadastrado.</div>';
        return;
    }
    
    let html = '<table>';
    html += `
        <thead>
            <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>Categoria</th>
                <th>Estoque</th>
                <th>Unidade</th>
                <th>Ações</th>
            </tr>
        </thead>
        <tbody>
    `;
    
    items.forEach(item => {
        html += `
            <tr>
                <td>${item.id}</td>
                <td><strong>${item.nome}</strong></td>
                <td>${item.categoria}</td>
                <td>${item.quantidade}</td>
                <td>${item.unidade}</td>
                <td>
                    <button class="btn btn-primary" style="padding:5px 10px;margin:2px;" onclick="editItem(${item.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger" style="padding:5px 10px;margin:2px;" onclick="deleteItem(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

function createNewItem() {
    const name = prompt('Nome do novo item:');
    if (!name) return;
    
    const category = prompt('Categoria do item:');
    const unit = prompt('Unidade de medida (kg, un, caixa, etc):');
    const quantity = prompt('Quantidade inicial:', '0');
    
    const items = JSON.parse(localStorage.getItem('items') || '[]');
    const newItem = {
        id: items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1,
        nome: name,
        categoria: category || 'Geral',
        quantidade: parseInt(quantity) || 0,
        unidade: unit || 'unidade',
        foto: null,
        criadoPor: getCurrentUser().usuario,
        dataCriacao: new Date().toISOString()
    };
    
    items.push(newItem);
    localStorage.setItem('items', JSON.stringify(items));
    
    showMessage('Item criado com sucesso!', 'success');
    loadEstoque();
    loadItemsForManagement();
}

function editItem(itemId) {
    const items = JSON.parse(localStorage.getItem('items') || '[]');
    const item = items.find(i => i.id === itemId);
    
    if (!item) {
        showMessage('Item não encontrado!', 'error');
        return;
    }
    
    const newName = prompt('Novo nome do item:', item.nome);
    if (newName === null) return;
    
    const newCategory = prompt('Nova categoria:', item.categoria);
    const newUnit = prompt('Nova unidade:', item.unidade);
    const newQuantity = prompt('Nova quantidade:', item.quantidade.toString());
    
    item.nome = newName || item.nome;
    item.categoria = newCategory || item.categoria;
    item.unidade = newUnit || item.unidade;
    item.quantidade = parseInt(newQuantity) || item.quantidade;
    
    localStorage.setItem('items', JSON.stringify(items));
    
    showMessage('Item atualizado com sucesso!', 'success');
    loadEstoque();
    loadItemsForManagement();
}

function deleteItem(itemId) {
    if (!confirm('Tem certeza que deseja excluir este item?')) return;
    
    const items = JSON.parse(localStorage.getItem('items') || '[]');
    const filteredItems = items.filter(i => i.id !== itemId);
    
    localStorage.setItem('items', JSON.stringify(filteredItems));
    
    showMessage('Item excluído com sucesso!', 'success');
    loadEstoque();
    loadItemsForManagement();
}

// ============================================
// FUNÇÕES DO PAINEL MEMBRO
// ============================================

function loadMemberDashboard() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'index.html';
        return;
    }
    
    document.getElementById('memberName').textContent = user.nome;
    document.getElementById('memberPassport').textContent = `#${user.usuario}`;
    
    loadItemsForDeposit();
    loadItemsForWithdrawal();
    loadMemberHistory();
}

function loadItemsForDeposit() {
    const items = JSON.parse(localStorage.getItem('items') || '[]');
    const container = document.getElementById('depositContainer');
    
    if (!container) return;
    
    if (items.length === 0) {
        container.innerHTML = '<div class="message info">Nenhum item disponível para depósito.</div>';
        return;
    }
    
    let html = '<div class="items-grid">';
    
    items.forEach(item => {
        html += `
            <div class="item-card">
                <div class="item-image">
                    ${item.foto ? 
                        `<img src="${item.foto}" alt="${item.nome}" style="width:100%;height:100%;border-radius:10px;object-fit:cover;">` : 
                        `<i class="fas fa-box"></i>`
                    }
                </div>
                <div class="item-name">${item.nome}</div>
                <div class="item-quantity">Estoque: ${item.quantidade} ${item.unidade}</div>
                <div class="form-row" style="margin-top:15px;">
                    <input type="number" id="depositQty-${item.id}" placeholder="Quantidade" min="1" style="padding:10px;border-radius:5px;border:1px solid #ddd;width:100%;">
                    <input type="text" id="depositObs-${item.id}" placeholder="Observação (opcional)" style="padding:10px;border-radius:5px;border:1px solid #ddd;width:100%;margin-top:5px;">
                    <button class="btn btn-success" style="margin-top:10px;width:100%;" onclick="registerDeposit(${item.id})">
                        <i class="fas fa-plus-circle"></i> Registrar Depósito
                    </button>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

function loadItemsForWithdrawal() {
    const items = JSON.parse(localStorage.getItem('items') || '[]');
    const container = document.getElementById('withdrawalContainer');
    
    if (!container) return;
    
    if (items.length === 0) {
        container.innerHTML = '<div class="message info">Nenhum item disponível para retirada.</div>';
        return;
    }
    
    let html = '<div class="items-grid">';
    
    items.forEach(item => {
        html += `
            <div class="item-card">
                <div class="item-image">
                    ${item.foto ? 
                        `<img src="${item.foto}" alt="${item.nome}" style="width:100%;height:100%;border-radius:10px;object-fit:cover;">` : 
                        `<i class="fas fa-box"></i>`
                    }
                </div>
                <div class="item-name">${item.nome}</div>
                <div class="item-quantity">Disponível: ${item.quantidade} ${item.unidade}</div>
                <div class="form-row" style="margin-top:15px;">
                    <input type="number" id="withdrawalQty-${item.id}" placeholder="Quantidade" min="1" max="${item.quantidade}" style="padding:10px;border-radius:5px;border:1px solid #ddd;width:100%;">
                    <input type="text" id="withdrawalObs-${item.id}" placeholder="Observação (opcional)" style="padding:10px;border-radius:5px;border:1px solid #ddd;width:100%;margin-top:5px;">
                    <button class="btn btn-warning" style="margin-top:10px;width:100%;" onclick="registerWithdrawal(${item.id})">
                        <i class="fas fa-minus-circle"></i> Registrar Retirada
                    </button>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

function registerDeposit(itemId) {
    const qtyInput = document.getElementById(`depositQty-${itemId}`);
    const obsInput = document.getElementById(`depositObs-${itemId}`);
    
    const quantidade = parseInt(qtyInput.value);
    const observacao = obsInput.value.trim();
    
    if (!quantidade || quantidade <= 0) {
        showMessage('Digite uma quantidade válida!', 'error');
        return;
    }
    
    const user = getCurrentUser();
    const items = JSON.parse(localStorage.getItem('items') || '[]');
    const itemIndex = items.findIndex(i => i.id === itemId);
    
    if (itemIndex === -1) {
        showMessage('Item não encontrado!', 'error');
        return;
    }
    
    // Atualizar estoque
    items[itemIndex].quantidade += quantidade;
    
    // Registrar movimentação
    const movements = JSON.parse(localStorage.getItem('movements') || '[]');
    const newMovement = {
        id: movements.length > 0 ? Math.max(...movements.map(m => m.id)) + 1 : 1,
        tipo: "deposito",
        itemId: itemId,
        itemNome: items[itemIndex].nome,
        quantidade: quantidade,
        usuarioId: user.id,
        usuarioNome: user.nome,
        usuarioLogin: user.usuario,
        data: new Date().toISOString(),
        observacao: observacao || "Depósito realizado"
    };
    
    movements.push(newMovement);
    
    // Salvar tudo
    localStorage.setItem('items', JSON.stringify(items));
    localStorage.setItem('movements', JSON.stringify(movements));
    
    showMessage(`Depósito de ${quantidade} ${items[itemIndex].unidade} de ${items[itemIndex].nome} registrado!`, 'success');
    
    // Limpar campos
    qtyInput.value = '';
    obsInput.value = '';
    
    // Atualizar displays
    loadItemsForDeposit();
    loadItemsForWithdrawal();
    loadMemberHistory();
}

function registerWithdrawal(itemId) {
    const qtyInput = document.getElementById(`withdrawalQty-${itemId}`);
    const obsInput = document.getElementById(`withdrawalObs-${itemId}`);
    
    const quantidade = parseInt(qtyInput.value);
    const observacao = obsInput.value.trim();
    
    if (!quantidade || quantidade <= 0) {
        showMessage('Digite uma quantidade válida!', 'error');
        return;
    }
    
    const user = getCurrentUser();
    const items = JSON.parse(localStorage.getItem('items') || '[]');
    const itemIndex = items.findIndex(i => i.id === itemId);
    
    if (itemIndex === -1) {
        showMessage('Item não encontrado!', 'error');
        return;
    }
    
    // Verificar se há estoque suficiente
    if (items[itemIndex].quantidade < quantidade) {
        showMessage(`Estoque insuficiente! Disponível: ${items[itemIndex].quantidade} ${items[itemIndex].unidade}`, 'error');
        return;
    }
    
    // Atualizar estoque
    items[itemIndex].quantidade -= quantidade;
    
    // Registrar movimentação
    const movements = JSON.parse(localStorage.getItem('movements') || '[]');
    const newMovement = {
        id: movements.length > 0 ? Math.max(...movements.map(m => m.id)) + 1 : 1,
        tipo: "retirada",
        itemId: itemId,
        itemNome: items[itemIndex].nome,
        quantidade: quantidade,
        usuarioId: user.id,
        usuarioNome: user.nome,
        usuarioLogin: user.usuario,
        data: new Date().toISOString(),
        observacao: observacao || "Retirada realizada"
    };
    
    movements.push(newMovement);
    
    // Salvar tudo
    localStorage.setItem('items', JSON.stringify(items));
    localStorage.setItem('movements', JSON.stringify(movements));
    
    showMessage(`Retirada de ${quantidade} ${items[itemIndex].unidade} de ${items[itemIndex].nome} registrada!`, 'success');
    
    // Limpar campos
    qtyInput.value = '';
    obsInput.value = '';
    
    // Atualizar displays
    loadItemsForDeposit();
    loadItemsForWithdrawal();
    loadMemberHistory();
}

function loadMemberHistory() {
    const user = getCurrentUser();
    const movements = JSON.parse(localStorage.getItem('movements') || '[]');
    const userMovements = movements.filter(m => m.usuarioId === user.id);
    const container = document.getElementById('memberHistoryContainer');
    
    if (!container) return;
    
    if (userMovements.length === 0) {
        container.innerHTML = '<div class="message info">Nenhuma movimentação registrada.</div>';
        return;
    }
    
    let html = '<table>';
    html += `
        <thead>
            <tr>
                <th>Data</th>
                <th>Tipo</th>
                <th>Item</th>
                <th>Quantidade</th>
                <th>Observação</th>
            </tr>
        </thead>
        <tbody>
    `;
    
    // Ordenar por data (mais recente primeiro)
    userMovements.sort((a, b) => new Date(b.data) - new Date(a.data));
    
    userMovements.forEach(mov => {
        const date = new Date(mov.data);
        const tipoClass = mov.tipo === 'deposito' ? 'badge-success' : 'badge-danger';
        const tipoText = mov.tipo === 'deposito' ? 'Depósito' : 'Retirada';
        
        html += `
            <tr>
                <td>${date.toLocaleDateString()} ${date.toLocaleTimeString()}</td>
                <td><span class="badge ${tipoClass}">${tipoText}</span></td>
                <td>${mov.itemNome}</td>
                <td>${mov.quantidade}</td>
                <td>${mov.observacao || '-'}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

// ============================================
// FUNÇÕES UTILITÁRIAS
// ============================================

function getCurrentUser() {
    const userStr = sessionStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

function showMessage(text, type) {
    // Tentar encontrar elemento de mensagem
    let messageDiv = document.getElementById('message');
    
    if (!messageDiv) {
        // Criar se não existir
        messageDiv = document.createElement('div');
        messageDiv.id = 'message';
        document.body.appendChild(messageDiv);
    }
    
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';
    
    if (type === 'success') {
        setTimeout(() => {
            messageDiv.style.display = 'none';
        }, 3000);
    }
}

function showSection(sectionId) {
    // Esconder todas as seções
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remover active de todos os itens do menu
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Mostrar seção selecionada
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
    }
    
    // Ativar item do menu correspondente
    const menuItem = document.querySelector(`[onclick="showSection('${sectionId}')"]`);
    if (menuItem) {
        menuItem.classList.add('active');
    }
}

// ============================================
// INICIALIZAÇÃO
// ============================================

// Inicializar quando a página carregar
if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', function() {
        initializeData();
        
        // Verificar se está em página de login ou painel
        if (window.location.pathname.includes('admin.html')) {
            loadAdminDashboard();
        } else if (window.location.pathname.includes('membro.html')) {
            loadMemberDashboard();
        }
    });
}