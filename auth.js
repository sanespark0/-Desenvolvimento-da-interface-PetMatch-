// ============================================
// PETMATCH — AUTENTICAÇÃO E PERFIL
// ============================================
const AUTH_API = 'https://localhost:44383/api/usuarios';
const CHAVE_SESSAO = 'petmatch_usuario'; // quem está logado: id, nome, e-mail
const CHAVE_PERFIS = 'petmatch_perfis'; // dados do perfil por e-mail: foto, bio, cidade...
const ROTAS = { login: 'login.usuario/login.html', cadastro: 'Cadastro.usuario/cadastro.html' };

const lerJSON = (chave, padrao) => {
  try {
    return JSON.parse(localStorage.getItem(chave)) ?? padrao;
  } catch {
    return padrao;
  }
};
const gravarJSON = (chave, valor) => {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch (e) {
    console.warn('Não foi possível salvar:', e.message);
    return false;
  }
};

const PetMatchAuth = {
  usuarioAtual() {
    const sessao = lerJSON(CHAVE_SESSAO, null);
    if (!sessao?.email) return null;
    return { ...sessao, ...(lerJSON(CHAVE_PERFIS, {})[sessao.email] || {}) };
  },

  salvar(u) {
    gravarJSON(CHAVE_SESSAO, { id: u.id, nome: u.nome, email: u.email });
    const perfis = lerJSON(CHAVE_PERFIS, {});
    perfis[u.email] = { ...perfis[u.email], desde: perfis[u.email]?.desde || new Date().toISOString() };
    gravarJSON(CHAVE_PERFIS, perfis);
  },

  atualizar({ nome, cidade, bio, foto }) {
    const u = this.usuarioAtual();
    if (!u) return false;
    const perfis = lerJSON(CHAVE_PERFIS, {});
    const p = { ...perfis[u.email], nome, cidade, bio };
    if (foto !== undefined) {
      if (foto) p.foto = foto;
      else delete p.foto;
    }
    perfis[u.email] = p;
    return gravarJSON(CHAVE_PERFIS, perfis);
  },

  sair() {
    localStorage.removeItem(CHAVE_SESSAO);
  },

  apagarDados() {
    const u = this.usuarioAtual();
    const perfis = lerJSON(CHAVE_PERFIS, {});
    if (u) delete perfis[u.email];
    gravarJSON(CHAVE_PERFIS, perfis);
    localStorage.removeItem('petmatch_favoritos');
    this.sair();
  },

  exigirLogin() {
    const u = this.usuarioAtual();
    if (!u) {
      const atual = window.location.pathname.split('/').pop() || 'index.html';
      window.location.replace(`${ROTAS.login}?voltar=${encodeURIComponent(atual)}`);
      return null;
    }
    return u;
  },

  avatarPadrao(nome) {
    const letras = (nome || '?').match(/\p{L}/gu) || ['?'];
    const iniciais = (letras[0] + (nome.includes(' ') ? nome.split(' ').pop().match(/\p{L}/u)?.[0] || '' : '')).toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="#FF7A45"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-family="Nunito,sans-serif" font-size="38" font-weight="800" fill="#fff">${iniciais}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  },

  async _post(caminho, corpo) {
    if (!['localhost', '127.0.0.1'].includes(window.location.hostname)) {
      throw new Error('API indisponível');
    }
    const r = await fetch(`${AUTH_API}${caminho}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
    });
    let dados = null;
    try {
      dados = await r.json();
    } catch {}
    return { ok: r.ok, dados };
  },

  async login(email, senha) {
    try {
      const r = await this._post('/login', { email, senha });
      if (!r.ok) return { ok: false, erro: r.dados?.mensagem || 'E-mail ou senha incorretos.' };
      this.salvar(r.dados);
      return { ok: true };
    } catch {
    
      this.salvar({ nome: email.split('@')[0], email });
      return { ok: true, demo: true };
    }
  },

  async cadastrar({ nome, email, senha, objetivo }) {
    try {
      const r = await this._post('', { nome, email, senha, objetivo });
      if (!r.ok) return { ok: false, erro: r.dados?.mensagem || 'Não foi possível criar a conta.' };
      this.salvar(r.dados);
      return { ok: true };
    } catch {
      this.salvar({ nome, email });
      return { ok: true, demo: true };
    }
  },

  avisar(form, texto, erro = false) {
    let p = form.querySelector('.aviso-form');
    if (!p) {
      p = document.createElement('p');
      p.className = 'aviso-form';
      p.setAttribute('role', 'status');
      p.style.cssText = 'margin-top:12px;font-size:13px;font-weight:700;text-align:center;';
      form.appendChild(p);
    }
    p.style.color = erro ? '#b3261e' : '#6F6F6F';
    p.textContent = texto;
  },
};

(() => {
  const u = PetMatchAuth.usuarioAtual();
  const irParaPerfil = () => (window.location.href = 'perfil.html');

  document.querySelectorAll('.header-actions').forEach((area) => {
    const avatar = area.querySelector('.avatar-header');
    if (u) {
      if (!avatar) return;
      avatar.src = u.foto || PetMatchAuth.avatarPadrao(u.nome);
      avatar.alt = `Abrir perfil de ${u.nome}`;
      avatar.tabIndex = 0;
      avatar.setAttribute('role', 'link');
      avatar.addEventListener('click', irParaPerfil);
      avatar.addEventListener('keydown', (e) => e.key === 'Enter' && irParaPerfil());
    } else {
      avatar?.remove();
      const entrar = document.createElement('a');
      entrar.className = 'btn-entrar';
      entrar.href = ROTAS.login;
      entrar.textContent = 'Entrar';
      area.appendChild(entrar);
    }
  });

  const titulo = document.getElementById('titulo-boas-vindas');
  if (titulo) {
    titulo.textContent = u ? `Bem-vindo de volta, ${u.nome.split(' ')[0]}! 👋` : 'Bem-vindo ao PetMatch! 👋';
  }

  const hero = document.querySelector('.hero-content');
  if (hero && !u) {
    const criar = document.createElement('a');
    criar.className = 'btn-hero btn-secundario';
    criar.href = ROTAS.cadastro;
    criar.textContent = 'Criar conta grátis';
    hero.appendChild(criar);
  }
})();