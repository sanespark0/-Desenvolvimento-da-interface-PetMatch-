document.getElementById('form-login').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const botao = form.querySelector('.btn-primary');
  const email = document.getElementById('email').value.trim();
  const senha = document.getElementById('senha').value;

  botao.disabled = true;
  botao.textContent = 'Entrando...';

  const r = await PetMatchAuth.login(email, senha);

  if (!r.ok) {
    PetMatchAuth.avisar(form, r.erro, true);
    botao.disabled = false;
    botao.textContent = 'Entrar';
    return;
  }

  if (r.demo) PetMatchAuth.avisar(form, 'Modo demonstração: a API está indisponível.');
  botao.textContent = 'Sucesso! ✓';
  botao.style.backgroundColor = '#4CAF50';
  setTimeout(() => {
    const voltar = new URLSearchParams(window.location.search).get('voltar') || '';
    window.location.href = /^[\w-]+\.html$/.test(voltar) ? `../${voltar}` : '../index.html';
  }, 800);
});