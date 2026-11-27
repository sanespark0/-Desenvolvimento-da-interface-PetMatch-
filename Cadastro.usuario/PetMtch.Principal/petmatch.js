// ============================================
// PETMATCH — RENDERIZAÇÃO E INTERATIVIDADE
// ============================================

const containerCarrossel = document.getElementById('carrossel-recentes');
let categoriaAtual = 'todos';
let termoBusca = '';

// --- CRIAÇÃO DOS CARDS ---
function criarCardHTML(pet) {
  return `
    <article class="card-pet" data-categoria="${pet.categoria}" data-nome="${pet.nome.toLowerCase()}">
      <div class="card-img-wrapper">
        <img src="${pet.img}" alt="${pet.nome}">
        <span class="badge-genero">${pet.genero || 'Adotar'}</span>
        <button class="btn-favorito">🤍</button>
      </div>
      <div class="card-info">
        <h3>${pet.nome}</h3>
        <p>${pet.raca} • ${pet.idade}</p>
        <div class="card-local">
          <span>📍</span>
          <span>${pet.distancia || pet.cidade}</span>
        </div>
      </div>
    </article>
  `;
}

// --- RENDERIZAÇÃO DA HOME ---
function renderizarPagina() {
  if (containerCarrossel && dadosPets.recentes && dadosPets.recentes.length > 0) {
    containerCarrossel.innerHTML = dadosPets.recentes.map(criarCardHTML).join('');
  }
}

// --- FILTROS DA HOME ---
function aplicarFiltros() {
  const cards = document.querySelectorAll('.card-pet');
  const deveAparecer = (elemento) => {
    const catElemento = elemento.getAttribute('data-categoria');
    const nomeElemento = elemento.getAttribute('data-nome');
    const matchCategoria = (categoriaAtual === 'todos') || (catElemento === categoriaAtual);
    const matchBusca = nomeElemento.includes(termoBusca);
    return matchCategoria && matchBusca;
  };
  cards.forEach(card => {
    card.style.display = deveAparecer(card) ? 'block' : 'none';
  });
}

// --- INTERATIVIDADE GERAL (FAVORITOS E HOME) ---
function ativarInteratividade() {
  // Filtros da Home
  const categorias = document.querySelectorAll('.categoria');
  categorias.forEach(cat => {
    cat.addEventListener('click', () => {
      categorias.forEach(c => c.classList.remove('ativo'));
      cat.classList.add('ativo');
      categoriaAtual = cat.getAttribute('data-filtro') || 'todos';
      aplicarFiltros();
    });
  });

  // Favoritos (Salva no LocalStorage)
  document.addEventListener('click', (e) => {
    if (e.target.matches('.btn-favorito, .btn-favorito-lista')) {
      const btn = e.target;
      const card = btn.closest('.card-pet') || btn.closest('.item-recente');
      const petNome = card.getAttribute('data-nome');
      
      let favoritos = JSON.parse(localStorage.getItem('petmatch_favoritos')) || [];

      if (btn.textContent.trim() === '🤍') {
        btn.textContent = '❤️';
        if (!favoritos.includes(petNome)) favoritos.push(petNome);
      } else {
        btn.textContent = '🤍';
        favoritos = favoritos.filter(nome => nome !== petNome);
      }
      localStorage.setItem('petmatch_favoritos', JSON.stringify(favoritos));
    }
  });

  // Busca da Home
  const inputBusca = document.querySelector('.busca');
  if (inputBusca) {
    inputBusca.addEventListener('input', (e) => {
      termoBusca = e.target.value.toLowerCase();
      aplicarFiltros();
    });
  }
}

// --- RECUPERAR FAVORITOS AO CARREGAR ---
function carregarFavoritosSalvos() {
  const favoritosSalvos = JSON.parse(localStorage.getItem('petmatch_favoritos')) || [];
  document.querySelectorAll('.card-pet, .item-recente').forEach(card => {
    const petNome = card.getAttribute('data-nome');
    if (favoritosSalvos.includes(petNome)) {
      const btnFavorito = card.querySelector('.btn-favorito, .btn-favorito-lista');
      if (btnFnavorito) {
        btnFavorito.textContent = '❤️';
      }
    }
  });
}

// --- NAVBAR DINÂMICA ---
function renderizarNavbar() {
  const navbar = document.getElementById('navbar-container');
  if (!navbar) return;

  const path = window.location.pathname;
  const paginaAtual = path.includes('explorar') ? 'explorar' : 
                      path.includes('favoritos') ? 'favoritos' : 
                      path.includes('mensagens') ? 'mensagens' : 
                      path.includes('perfil') ? 'perfil' : 'home';

  navbar.innerHTML = `
    <div class="nav-logo">
      <div class="logo-icon">🐾</div>
      <span class="logo-text">PetMatch</span>
    </div>
    <ul class="nav-links">
      <li class="${paginaAtual === 'home' ? 'ativo' : ''}">
        <a href="petmatch.html"><i class="ph ph-house"></i> <span>Home</span></a>
      </li>
      <li class="${paginaAtual === 'explorar' ? 'ativo' : ''}">
        <a href="explorar.html"><i class="ph ph-magnifying-glass"></i> <span>Explorar</span></a>
      </li>
      <li class="${paginaAtual === 'favoritos' ? 'ativo' : ''}">
        <a href="favoritos.html"><i class="ph ph-heart"></i> <span>Favoritos</span></a>
      </li>
      <li class="${paginaAtual === 'mensagens' ? 'ativo' : ''}">
        <a href="mensagens.html"><i class="ph ph-chat-circle"></i> <span>Mensagens</span></a>
      </li>
      <li class="${paginaAtual === 'perfil' ? 'ativo' : ''}">
        <a href="perfil.html"><i class="ph ph-user"></i> <span>Perfil</span></a>
      </li>
    </ul>
    
    <!-- NOVO: Rodapé Decorativo -->
    <div class="sidebar-footer">
      <img src="img/ilustracao-pets.png" alt="Ilustração decorativa" class="sidebar-bg-image">
      <span class="sidebar-paw"></span>
      <p class="sidebar-text"></p>
    </div>
  `;
}
// --- PÁGINA EXPLORAR ---
function renderizarPaginaExplorar() {
  const container = document.getElementById('container-explorar');
  if (!container) return; 

  const todosPets = [...dadosPets.recentes, ...dadosPets.adicionados];
  if (todosPets.length > 0) {
    container.innerHTML = todosPets.map(criarCardHTML).join('');
  }
}

function ativarInteratividadeExplorar() {
  const inputBusca = document.getElementById('busca-explorar');
  const botoesCategoria = document.querySelectorAll('.categoria');
  
  if (!inputBusca) return; 

  let categoriaAtualExp = 'todos';
  let termoBuscaExp = '';

  const filtrarExplorar = () => {
    const cards = document.querySelectorAll('#container-explorar .card-pet');
    cards.forEach(card => {
      const catCard = card.getAttribute('data-categoria');
      const nomeCard = card.getAttribute('data-nome');
      const matchCat = (categoriaAtualExp === 'todos') || (catCard === categoriaAtualExp);
      const matchBusca = nomeCard.includes(termoBuscaExp);
      card.style.display = (matchCat && matchBusca) ? 'block' : 'none';
    });
  };

  inputBusca.addEventListener('input', (e) => {
    termoBuscaExp = e.target.value.toLowerCase();
    filtrarExplorar();
  });

  botoesCategoria.forEach(cat => {
    cat.addEventListener('click', () => {
      botoesCategoria.forEach(c => c.classList.remove('ativo'));
      cat.classList.add('ativo');
      categoriaAtualExp = cat.getAttribute('data-filtro') || 'todos';
      filtrarExplorar();
    });
  });
}

// --- PÁGINA FAVORITOS ---
function renderizarPaginaFavoritos() {
  const container = document.getElementById('container-favoritos');
  if (!container) return; 

  const favoritosSalvos = JSON.parse(localStorage.getItem('petmatch_favoritos')) || [];
  const todosPets = [...dadosPets.recentes, ...dadosPets.adicionados];
  const petsFavoritos = todosPets.filter(pet => favoritosSalvos.includes(pet.nome.toLowerCase()));

  if (petsFavoritos.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; margin-top: 40px; color: var(--texto-cinza);">
        <h2 style="font-size: 20px; margin-bottom: 8px;">Nenhum pet favoritado ainda 🐾</h2>
        <p>Explore a plataforma e clique no coração dos pets que você amou!</p>
        <a href="petmatch.html" style="display: inline-block; margin-top: 20px; padding: 12px 24px; background: var(--laranja); color: white; border-radius: 12px; text-decoration: none; font-weight: 700;">Voltar para a Home</a>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="carrossel-pets" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 24px;">
      ${petsFavoritos.map(criarCardHTML).join('')}
    </div>
  `;

  // Reativa os botões de favorito nos cards de favoritos
  ativarInteratividade();
}

// ============================================
// INICIALIZAÇÃO (CHAMANDO TUDO)
// ============================================
renderizarNavbar();

renderizarPagina();
ativarInteratividade();
carregarFavoritosSalvos();
renderizarPaginaExplorar();
ativarInteratividadeExplorar();
renderizarPaginaFavoritos();