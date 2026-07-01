// 1. IMPORTAÇÕES
// Importa o componente 'Link' do React Router. 
// Ele substitui o <a> do HTML para navegar entre páginas sem recarregar o navegador.
import { Link } from "react-router-dom";

// Importa o arquivo CSS responsável pela estilização visual deste componente.
import './Navbar.css';

// 2. DEFINIÇÃO DO COMPONENTE
// Declara a função do componente funcional chamado 'Navbar'.
function Navbar() {
  return (
    // Tag estrutural do HTML5 para barras de navegação, com classe para estilização.
    <nav className="navbar">
      
      {/* SEÇÃO DO LOGO */}
      <div className="navbar-logo">
        {/* 'to="/"' faz com que clicar no logo leve o usuário de volta para a página inicial */}
        <Link to="/">
          {/* Imagem do logo (buscada na pasta public) e o texto da marca */}
          <img src="/iconmytravel.png" alt="Logo My Travel" className="logo-img" />
          MY TRAVEL
        </Link>
      </div>

      {/* SEÇÃO DOS LINKS DE NAVEGAÇÃO */}
      <div className="navbar-links">
        {/* Link para a página de Feed (Home) */}
        <Link to="/" className="nav-item">Feed</Link>
        
        {/* Link para a página de painel de controle (Dashboard) */}
        <Link to="/dashboard" className="nav-item">Dashboard</Link>
        
        {/* Link para criar uma publicação. A classe 'btn-login' indica que ele será estilizado como botão */}
        <Link to="/postar" className="nav-item btn-login">Nova Postagem</Link>
      </div>

    </nav>
  );
}

// 3. EXPORTAÇÃO
// Exporta o componente para que ele possa ser usado no arquivo principal (geralmente App.jsx).
export default Navbar;