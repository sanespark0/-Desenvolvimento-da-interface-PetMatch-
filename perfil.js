(() => {
  if (!PetMatchAuth.exigirLogin()) return; // sem conta, vai para o login e volta aqui

  const $ = (id) => document.getElementById(id);
  const dlgEditar = $('dlg-editar');
  const dlgConfig = $('dlg-config');
  const form = $('form-editar');
  let fotoNova; 

  function totalFavoritos() {
    try {
      return (JSON.parse(localStorage.getItem('petmatch_favoritos')) || []).length;
    } catch {
      return 0;
    }
  }

  function render() {
    const u = PetMatchAuth.usuarioAtual();
    $('foto-perfil').src = u.foto || PetMatchAuth.avatarPadrao(u.nome);
    $('nome-perfil').textContent = u.nome;
    $('bio-perfil').textContent = u.bio || 'Amante de animais 🐾';
    $('meta-perfil').textContent = [u.email, u.cidade].filter(Boolean).join(' • ');
    $('stat-favoritos').textContent = totalFavoritos();
    $('stat-desde').textContent = u.desde
      ? new Date(u.desde).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })
      : '—';
  }

  function reduzirImagem(arquivo, lado = 256) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(arquivo);
      const img = new Image();
      img.onload = () => {
        const s = Math.min(img.width, img.height);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = lado;
        canvas.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, lado, lado);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Imagem inválida'));
      };
      img.src = url;
    });
  }

  $('abrir-editar').addEventListener('click', () => {
    const u = PetMatchAuth.usuarioAtual();
    fotoNova = undefined;
    $('campo-nome').value = u.nome;
    $('campo-email').value = u.email;
    $('campo-cidade').value = u.cidade || '';
    $('campo-bio').value = u.bio || '';
    $('previa-foto').src = u.foto || PetMatchAuth.avatarPadrao(u.nome);
    form.querySelector('.aviso-form')?.remove();
    dlgEditar.showModal();
  });

  $('campo-foto').addEventListener('change', async (e) => {
    const arquivo = e.target.files[0];
    if (!arquivo) return;
    if (!arquivo.type.startsWith('image/') || arquivo.size > 8 * 1024 * 1024) {
      PetMatchAuth.avisar(form, 'Escolha uma imagem de até 8 MB.', true);
      return;
    }
    try {
      fotoNova = await reduzirImagem(arquivo);
      $('previa-foto').src = fotoNova;
    } catch {
      PetMatchAuth.avisar(form, 'Não foi possível ler essa imagem.', true);
    }
  });

  $('remover-foto').addEventListener('click', () => {
    fotoNova = '';
    $('previa-foto').src = PetMatchAuth.avatarPadrao($('campo-nome').value || 'Pet');
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = $('campo-nome').value.trim();
    if (!nome) return PetMatchAuth.avisar(form, 'Informe seu nome.', true);

    const salvou = PetMatchAuth.atualizar({
      nome,
      cidade: $('campo-cidade').value.trim(),
      bio: $('campo-bio').value.trim(),
      foto: fotoNova,
    });
    if (!salvou) return PetMatchAuth.avisar(form, 'Não foi possível salvar. Tente uma foto menor.', true);

    dlgEditar.close();
    render();
  });

  $('abrir-config').addEventListener('click', () => dlgConfig.showModal());

  $('limpar-fav').addEventListener('click', () => {
    if (!window.confirm('Remover todos os seus favoritos?')) return;
    localStorage.removeItem('petmatch_favoritos');
    render();
    dlgConfig.close();
  });

  $('sair').addEventListener('click', () => {
    PetMatchAuth.sair();
    window.location.href = 'index.html';
  });

  $('apagar-dados').addEventListener('click', () => {
    if (!window.confirm('Apagar perfil e favoritos deste navegador? Isso não pode ser desfeito.')) return;
    PetMatchAuth.apagarDados();
    window.location.href = 'index.html';
  });

  document.querySelectorAll('[data-fechar]').forEach((b) =>
    b.addEventListener('click', () => b.closest('dialog').close())
  );
  [dlgEditar, dlgConfig].forEach((d) =>
    d.addEventListener('click', (e) => {
      if (e.target === d) d.close();
    })
  );

  render();
})();