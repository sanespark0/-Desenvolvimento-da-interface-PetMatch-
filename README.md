🐾 PetMatch — Plataforma de Adoção

O PetMatch conecta pessoas que querem adotar a ONGs e abrigos da região. Começou como atividade de compensação do curso de Análise e Desenvolvimento de Sistemas e foi evoluído para peça de portfólio: do protótipo no Figma ao front-end e a uma API própria com banco de dados.

Tela inicial do PetMatch

📸 Screenshot
![alt text](screenshot.png.png)

🔗 Links
[Protótipo no Figma](https://www.figma.com/design/f0litjGeWRK3CGKVRObMWf/petmatch?node-id=0-1&p=f&t=a1moqNJrjKdZ4rtH-0)
 [Acessar o Site]( https://sanespark0.github.io/-Desenvolvimento-da-interface-PetMatch-/)
Sobre a versão publicada: a API roda apenas localmente. No site do GitHub Pages os pets vêm do arquivo pets.json e login/cadastro funcionam em modo demonstração (dados guardados só no navegador). Para ver o sistema completo, rode a API como descrito abaixo.

✨ Funcionalidades
Listagem de pets com busca por nome e filtro por espécie
Página de detalhes do pet (porte, vacinação, castração)
Favoritos salvos no navegador (localStorage), por id do pet
Cadastro em duas etapas e login, com senha protegida por hash e sessão por token JWT
Perfil do usuário: editar nome, cidade, bio e foto (a foto é recortada e reduzida no navegador); dados gravados no SQL Server quando a API está ligada
Configurações: limpar favoritos, sair da conta e apagar os dados
Design responsivo: barra inferior no celular e menu lateral no desktop
Acessibilidade: foco visível, rótulos nos botões, navegação por teclado nos cards e janelas nativas (<dialog>)
Se a API estiver fora do ar, o site continua funcionando com o pets.json
🛠 Tecnologias

Front-end: HTML5 semântico, CSS3 (Flexbox, Grid, variáveis, media queries), JavaScript puro, Phosphor Icons

Back-end: ASP.NET Core Web API, Entity Framework Core (migrations), SQL Server, autenticação JWT, PasswordHasher para senhas

Design: Figma

🗂 Estrutura
index.html, explorar.html, detalhe.html, favoritos.html, mensagens.html, perfil.html
petmatch.css          estilos de todo o site
petmatch.js           navegação, cards, filtros e favoritos
auth.js               sessão, login e perfil (API + modo demonstração)
perfil.js             edição de perfil e configurações
pets.json             cópia dos dados da API, usada quando ela não está disponível
login.usuario/        página de login
Cadastro.usuario/     página de cadastro
img/                  imagens
api/                  código da API (controllers, models, contexto do banco)
▶️ Como rodar localmente

Front-end: abra a pasta no VS Code e use a extensão Live Server em index.html.

API (opcional, para o sistema completo):

Instale o .NET SDK e o SQL Server LocalDB (vem com o Visual Studio).
Defina a chave do token, fora do repositório:
dotnet user-secrets set "Jwt:Key" "uma-frase-longa-com-mais-de-32-caracteres"
Crie o banco: dotnet ef database update (ou Update-Database no Visual Studio).
Rode a API com o perfil https e confira a porta exibida no console.
Se a porta não for 7189, ajuste API_URL em petmatch.js e AUTH_API em auth.js.
⚠️ Limitações conhecidas
Os números da Home (pets adotados, ONGs, satisfação) são dados de demonstração.
A página de Mensagens usa conversas de exemplo.
Login com Google/Facebook e recuperação de senha ainda não existem.
A opção "Quero doar" é gravada no cadastro, mas ainda não há tela para ONGs cadastrarem pets.
Os favoritos ficam só no navegador; ainda não há tabela de favoritos no banco.
A foto de perfil é guardada no banco como texto, o que serve para um projeto de estudo; em produção o ideal é usar armazenamento de arquivos.
🚀 Próximos passos
[ ] Tabela de favoritos no banco
[ ] Cadastro de pets por ONGs
[ ] Mensagens entre adotante e ONG
[ ] Filtros por porte, idade e gênero
[ ] Hospedar a API para o site publicado funcionar completo

👩‍💻 Autora
Desenvolvido por Josane — GitHub