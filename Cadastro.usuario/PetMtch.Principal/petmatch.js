// ============================================
// PETMATCH — RENDERIZAÇÃO E INTERATIVIDADE
// ============================================
const containerCarrossel = document.getElementById('carrossel-recentes');
const containerLista = document.getElementById('lista-adicionados');


let categoriaAtual = 'todos';
let termoBusca = '';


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


function criarItemListaHTML(pet) {
  return `
    <article class="item-recente" data-categoria="${pet.categoria}" data-nome="${pet.nome.toLowerCase()}">
      <img src="${pet.img}" alt="${pet.nome}">
      <div class="item-info">
        <h3>${pet.nome}</h3>
        <p>${pet.raca}</p>
        <div class="card-local">
          <span>📍</span>
          <span>${pet.cidade}</span>
        </div>
      </div>
      <div class="item-right">
        <span class="badge-idade">${pet.idade}</span>
        <button class="btn-favorito-lista">🤍</button>
      </div>
    </article>
  `;
}


function renderizarPagina() {
  
  if (dadosPets.recentes && dadosPets.recentes.length > 0) {
    containerCarrossel.innerHTML = dadosPets.recentes.map(criarCardHTML).join('');
  }

  
  if (dadosPets.adicionados && dadosPets.adicionados.length > 0) {
    containerLista.innerHTML = dadosPets.adicionados.map(criarItemListaHTML).join('');
  }
}

// ============================================
// 5. (Filtro + Busca)
// ============================================
function aplicarFiltros() {
  
  const cards = document.querySelectorAll('.card-pet');
  const itens = document.querySelectorAll('.item-recente');

  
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

  
  itens.forEach(item => {
    item.style.display = deveAparecer(item) ? 'flex' : 'none';
  });
}

// ============================================
// (Cliques e Digitação)
// ============================================
function ativarInteratividade() {
  
  const categorias = document.querySelectorAll('.categoria');
  categorias.forEach(cat => {
    cat.addEventListener('click', () => {
      
      categorias.forEach(c => c.classList.remove('ativo'));
      cat.classList.add('ativo');
      
      
      categoriaAtual = cat.getAttribute('data-filtro') || 'todos';
      
      
      aplicarFiltros();
    });
  });

  
   
  document.addEventListener('click', (e) => {
    if (e.target.matches('.btn-favorito, .btn-favorito-lista')) {
      const btn = e.target;
      const card = btn.closest('.card-pet') || btn.closest('.item-recente');
      const petNome = card.getAttribute('data-nome'); // Pegamos o nome do pet
      
      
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

  
  const inputBusca = document.querySelector('.busca');
  if (inputBusca) {
    inputBusca.addEventListener('input', (e) => {
    
      termoBusca = e.target.value.toLowerCase();
      
      
      aplicarFiltros();
    });
  }
}


const nomeSalvo = localStorage.getItem('petmatch_usuario');
const tituloBoasVindas = document.getElementById('titulo-boas-vindas');
if (nomeSalvo && tituloBoasVindas) {
  const nomeFormatado = nomeSalvo.charAt(0).toUpperCase() + nomeSalvo.slice(1);
  tituloBoasVindas.textContent = `Bem-vindo de volta, ${nomeFormatado}! 👋`;
}

function carregarFavoritosSalvos() {
  const favoritosSalvos = JSON.parse(localStorage.getItem('petmatch_favoritos')) || [];
  
  document.querySelectorAll('.card-pet, .item-recente').forEach(card => {
    const petNome = card.getAttribute('data-nome');
    if (favoritosSalvos.includes(petNome)) {
      const btnFavorito = card.querySelector('.btn-favorito, .btn-favorito-lista');
      if (btnFavorito) {
        btnFavorito.textContent = '❤️';
      }
    }
  });
}
function renderizarNavbar(paginaAtiva) {
  const navbar = document.getElementById('navbar-container');
  if(!navbar) return;

  navbar.innerHTML = `
    <div class="nav-logo">
      <div class="logo-icon">🐾</div>
      <span class="logo-text">PetMatch</span>
    </div>
    <ul class="nav-links">
      <li class="${paginaAtiva === 'home' ? 'ativo' : ''}"><a href="petmatch.html">🏠 Home</a></li>
      <li class="${paginaAtiva === 'explorar' ? 'ativo' : ''}"><a href="explorar.html">🔍 Explorar</a></li>
      <li class="${paginaAtiva === 'favoritos' ? 'ativo' : ''}"><a href="favoritos.html">💜 Favoritos</a></li>
      <li class="${paginaAtiva === 'mensagens' ? 'ativo' : ''}"><a href="mensagens.html">💬 Mensagens</a></li>
      <li class="${paginaAtiva === 'perfil' ? 'ativo' : ''}"><a href="perfil.html">👤 Perfil</a></li>
    </ul>
  `;
}

const path = window.location.pathname;
const pagina = path.includes('explorar') ? 'explorar' : 
               path.includes('favoritos') ? 'favoritos' : 
               path.includes('mensagens') ? 'mensagens' : 
               path.includes('perfil') ? 'perfil' : 'home';
               
  
function renderizarPaginaFavoritos() {
  const container = document.getElementById('container-favoritos');
  if (!container) return; 


  const favoritosSalvos = JSON.parse(localStorage.getItem('petmatch_favoritos')) || [];

  
  const todosPets = [...dadosPets.recentes, ...dadosPets.adicionados];

  
  const petsFavoritos = todosPets.filter(pet => 
    favoritosSalvos.includes(pet.nome.toLowerCase())
  );

  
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


  ativarInteratividade();
  renderizarNavbar(); 
}


renderizarPaginaFavoritos();             
renderizarNavbar(pagina);
renderizarPagina();
ativarInteratividade();
carregarFavoritosSalvos();