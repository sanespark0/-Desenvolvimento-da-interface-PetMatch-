function proximaEtapa(numeroEtapa) {
  if (numeroEtapa === 2) {
    for (const campo of document.querySelectorAll('#etapa-1 input')) {
      if (!campo.reportValidity()) return;
    }
  }
  document.querySelectorAll('.etapa').forEach((etapa) => etapa.classList.remove('ativa'));
  document.getElementById(`etapa-${numeroEtapa}`).classList.add('ativa');
}

function voltarEtapa(numeroEtapa) {
  proximaEtapa(numeroEtapa);
}

document.getElementById('form-cadastro').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const botao = form.querySelector('.btn-primary');

  const nome = document.getElementById('nome').value.trim();
  const email = document.getElementById('email').value.trim();
  const senha = document.getElementById('senha').value;
  const objetivo = document.querySelector('input[name="objetivo"]:checked')?.value ?? null;
  const cidade = document.getElementById('cidade').value.trim();

  if (senha.length < 8) {
    PetMatchAuth.avisar(form, 'A senha precisa ter pelo menos 8 caracteres.', true);
    return;
  }

  botao.disabled = true;
  botao.textContent = 'Criando conta...';

  const r = await PetMatchAuth.cadastrar({ nome, email, senha, objetivo });

  if (!r.ok) {
    PetMatchAuth.avisar(form, r.erro, true);
    botao.disabled = false;
    botao.textContent = 'Criar conta';
    return;
  }

  if (r.demo) PetMatchAuth.avisar(form, 'Modo demonstração: a API está indisponível.');
  PetMatchAuth.atualizar({ nome, cidade }); // a cidade aparece no perfil
  botao.textContent = 'Conta criada! ✓';
  botao.style.backgroundColor = '#4CAF50';
  setTimeout(() => {
    window.location.href = '../index.html';
  }, 900);
});