// ============================================
// PETMATCH — RENDERIZAÇÃO E INTERATIVIDADE
// ============================================

const API_URL = 'https://localhost:44383/api/pets';
const CHAVE_FAVORITOS = 'petmatch_favoritos';

let cachePets = null;

async function buscarPets() {
  if (cachePets) return cachePets;
  const fontes = [API_URL, 'pets.json'];
  for (const url of fontes) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const dados = await r.json();
      if (Array.isArray(dados)) {
        cachePets = dados;
        return dados;
      }
    } catch (e) {
      console.warn(`Não foi possível carregar ${url}:`, e.message);
    }
  }
  throw new Error('Nenhuma fonte de dados disponível');
}

// --- FAVORITOS (por id) ---
function lerFavoritos() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_FAVORITOS)) || [];
  } catch {
    return [];
  }
}

function salvarFavoritos(lista) {
  try {
    localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(lista));
  } catch (e) {
    console.warn('Não foi possível salvar favoritos:', e.message);
  }
}

// --- UTILITÁRIOS ---
function escapar(texto) {
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}

function urlImagem(pet) {
  const img = pet.imagemUrl || pet.img || '';
  return /^(https?:)?\/\//.test(img) ? img : `img/${img}`;
}

function idDoPet(pet) {
  return String(pet.id ?? pet.Id);
}

// --- CARD ---
function criarCardHTML(pet) {
  const id = idDoPet(pet);
  const favorito = lerFavoritos().includes(id);
  return `
    <article class="card-pet" tabindex="0" role="link"
             aria-label="Ver detalhes de ${escapar(pet.nome)}" data-id="${escapar(id)}"
             data-categoria="${escapar(pet.categoria)}"
             data-nome="${escapar(pet.nome.toLowerCase())}">
      <div class="card-img-wrapper">
        <img src="${escapar(urlImagem(pet))}" alt="Foto de ${escapar(pet.nome)}" loading="lazy">
        <span class="badge-genero">${escapar(pet.genero || 'Adotar')}</span>
        <button class="btn-favorito" type="button"
                aria-pressed="${favorito}"
                aria-label="${favorito ? 'Remover' : 'Adicionar'} ${escapar(pet.nome)} dos favoritos">${favorito ? '❤️' : '🤍'}</button>
      </div>
      <div class="card-info">
        <h3>${escapar(pet.nome)}</h3>
        <p>${escapar(pet.raca)} • ${escapar(pet.idade)}</p>
        <div class="card-local">
          <span aria-hidden="true">📍</span>
          <span>${escapar(pet.distancia || pet.cidade)}</span>
        </div>
      </div>
    </article>
  `;
}

// --- ESTADOS DA LISTA ---
function mostrarCarregando(container) {
  container.setAttribute('aria-busy', 'true');
  container.innerHTML = '<p class="estado-lista">Carregando pets... 🐾</p>';
}

function mostrarErro(container) {
  container.removeAttribute('aria-busy');
  container.innerHTML =
    '<p class="estado-lista estado-erro">Não conseguimos carregar os pets agora. Tente novamente em instantes.</p>';
}

function renderizarLista(container, pets) {
  container.removeAttribute('aria-busy');
  if (pets.length === 0) {
    container.innerHTML = '<p class="estado-lista">Nenhum pet por aqui ainda.</p>';
    return;
  }
  container.innerHTML = pets.map(criarCardHTML).join('');
}

// --- FILTROS (Home e Explorar compartilham a mesma lógica) ---
function ativarFiltros(container) {
  const input = document.querySelector('.busca');
  const botoes = document.querySelectorAll('.categoria');
  if (!input && botoes.length === 0) return;

  let categoria = 'todos';
  let termo = '';

  const aplicar = () => {
    let visiveis = 0;
    container.querySelectorAll('.card-pet').forEach((card) => {
      const okCat = categoria === 'todos' || card.dataset.categoria === categoria;
      const okBusca = card.dataset.nome.includes(termo);
      const mostrar = okCat && okBusca;
      card.style.display = mostrar ? '' : 'none';
      if (mostrar) visiveis++;
    });

    let aviso = container.querySelector('.estado-vazio');
    if (visiveis === 0) {
      if (!aviso) {
        aviso = document.createElement('p');
        aviso.className = 'estado-lista estado-vazio';
        aviso.textContent = 'Nenhum pet encontrado com esses filtros.';
        container.appendChild(aviso);
      }
    } else if (aviso) {
      aviso.remove();
    }
  };

  input?.addEventListener('input', (e) => {
    termo = e.target.value.toLowerCase().trim();
    aplicar();
  });

  botoes.forEach((botao) => {
    botao.addEventListener('click', () => {
      botoes.forEach((b) => b.classList.remove('ativo'));
      botao.classList.add('ativo');
      categoria = botao.dataset.filtro || 'todos';
      aplicar();
    });
  });
}

function ativarFavoritos() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-favorito');
    if (!btn) {
      const cardClicado = e.target.closest('.card-pet');
      if (cardClicado) abrirDetalhe(cardClicado.dataset.id);
      return;
    }

    const card = btn.closest('[data-id]');
    const id = card.dataset.id;
    let favoritos = lerFavoritos();
    const jaFavorito = favoritos.includes(id);

    favoritos = jaFavorito ? favoritos.filter((f) => f !== id) : [...favoritos, id];
    salvarFavoritos(favoritos);

    btn.textContent = jaFavorito ? '🤍' : '❤️';
    btn.setAttribute('aria-pressed', String(!jaFavorito));

    // Na página de favoritos, o card some ao desfavoritar
    if (document.getElementById('container-favoritos') && jaFavorito) {
      card.remove();
      if (!document.querySelector('#container-favoritos .card-pet')) renderizarFavoritosVazio();
    }
  });
}

// --- DETALHE DO PET ---
function abrirDetalhe(id) {
  window.location.href = `detalhe.html?id=${encodeURIComponent(id)}`;
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.matches('.card-pet')) abrirDetalhe(e.target.dataset.id);
});

async function iniciarDetalhe() {
  const c = document.getElementById('container-detalhe');
  if (!c) return;
  const id = new URLSearchParams(window.location.search).get('id');
  mostrarCarregando(c);
  try {
    const pet = (await buscarPets()).find((p) => idDoPet(p) === id);
    c.removeAttribute('aria-busy');
    if (!pet) {
      c.innerHTML = `<div class="estado-lista"><h2>Pet não encontrado</h2>
        <a href="explorar.html" class="btn-hero">Ver todos os pets</a></div>`;
      return;
    }
    document.title = `PetMatch — ${pet.nome}`;
    const favorito = lerFavoritos().includes(id);
    const fatos = [
      ['Raça', pet.raca], ['Idade', pet.idade], ['Gênero', pet.genero], ['Porte', pet.porte],
      ['Vacinado', pet.vacinado], ['Castrado', pet.castrado], ['Local', pet.cidade],
    ].filter(([, v]) => v !== undefined && v !== null && v !== '');
    const texto = (v) => (typeof v === 'boolean' ? (v ? 'Sim' : 'Não') : v);

    c.innerHTML = `
      <article class="detalhe" data-id="${escapar(id)}">
        <div class="detalhe-foto">
          <img src="${escapar(urlImagem(pet))}" alt="Foto de ${escapar(pet.nome)}">
          <button class="btn-favorito" type="button" aria-pressed="${favorito}"
                  aria-label="Favoritar ${escapar(pet.nome)}">${favorito ? '❤️' : '🤍'}</button>
        </div>
        <div class="detalhe-corpo">
          <h2>${escapar(pet.nome)}</h2>
          <p class="detalhe-desc">${escapar(pet.descricao || `${pet.nome} está esperando por um lar. Fale com a ONG responsável para saber mais.`)}</p>
          <dl class="detalhe-fatos">
            ${fatos.map(([k, v]) => `<div><dt>${k}</dt><dd>${escapar(String(texto(v)))}</dd></div>`).join('')}
          </dl>
          <a href="mensagens.html" class="btn-hero">Quero adotar ${escapar(pet.nome)} 🐾</a>
        </div>
      </article>`;
  } catch (e) {
    console.error(e);
    mostrarErro(c);
  }
}

// --- NAVBAR ---
function carregarIcones() {
  if (document.querySelector('script[data-phosphor]')) return;
  const s = document.createElement('script');
  s.src = 'https://unpkg.com/@phosphor-icons/web';
  s.dataset.phosphor = 'true';
  document.head.appendChild(s);
}

function renderizarNavbar() {
  const navbar = document.getElementById('navbar-container');
  if (!navbar) return;
  carregarIcones();

  const path = window.location.pathname;
  const paginaAtual = ['explorar', 'favoritos', 'mensagens', 'perfil'].find((p) => path.includes(p)) || 'home';

  const itens = [
    ['home', 'index.html', 'ph-house', 'Home'],
    ['explorar', 'explorar.html', 'ph-magnifying-glass', 'Explorar'],
    ['favoritos', 'favoritos.html', 'ph-heart', 'Favoritos'],
    ['mensagens', 'mensagens.html', 'ph-chat-circle', 'Mensagens'],
    ['perfil', 'perfil.html', 'ph-user', 'Perfil'],
  ];

  navbar.innerHTML = `
    <div class="nav-logo">
      <div class="logo-icon">🐾</div>
      <span class="logo-text">PetMatch</span>
    </div>
    <ul class="nav-links">
      ${itens
        .map(
          ([chave, href, icone, rotulo]) => `
        <li class="${paginaAtual === chave ? 'ativo' : ''}">
          <a href="${href}" ${paginaAtual === chave ? 'aria-current="page"' : ''}>
            <i class="ph ${icone}" aria-hidden="true"></i> <span>${rotulo}</span>
          </a>
        </li>`
        )
        .join('')}
    </ul>
    <div class="sidebar-footer">
      <img src="img/ilustracao-pets.png" alt="" class="sidebar-bg-image">
    </div>
  `;
}

// --- PÁGINAS ---
async function iniciarListaPets(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  mostrarCarregando(container);
  try {
    renderizarLista(container, await buscarPets());
    ativarFiltros(container);
  } catch (e) {
    console.error(e);
    mostrarErro(container);
  }
}

function renderizarFavoritosVazio() {
  document.getElementById('container-favoritos').innerHTML = `
    <div class="estado-lista">
      <h2>Nenhum pet favoritado ainda 🐾</h2>
      <p>Explore a plataforma e toque no coração dos pets que você amou.</p>
      <a href="explorar.html" class="btn-hero">Explorar pets</a>
    </div>`;
}

async function iniciarFavoritos() {
  const container = document.getElementById('container-favoritos');
  if (!container) return;
  mostrarCarregando(container);
  try {
    const favoritos = lerFavoritos();
    const pets = (await buscarPets()).filter((p) => favoritos.includes(idDoPet(p)));
    if (pets.length === 0) return renderizarFavoritosVazio();
    container.removeAttribute('aria-busy');
    container.innerHTML = `<div class="grade-pets">${pets.map(criarCardHTML).join('')}</div>`;
  } catch (e) {
    console.error(e);
    mostrarErro(container);
  }
}

// ============================================
// INICIALIZAÇÃO
// ============================================
renderizarNavbar();
ativarFavoritos();
iniciarListaPets('carrossel-recentes'); // Home
iniciarListaPets('container-explorar'); // Explorar
iniciarFavoritos(); // Favoritos
iniciarDetalhe(); // Detalhe do pet