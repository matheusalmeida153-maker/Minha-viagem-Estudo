// 1. Importa o componente Link do react-router-dom. 
// O Link altera a URL do navegador e renderiza a nova tela instantaneamente SEM recarregar a página inteira.
import { Link } from "react-router-dom"

// 2. Importa o arquivo de estilos CSS exclusivo para esta barra de navegação.
import './Navbar.css'

function Navbar() {
  return (
    // 3. Tag semântica <nav> que indica para os navegadores e leitores de tela que este bloco é um menu de navegação.
    // O 'className' aplica os estilos definidos para a classe (.navbar) lá no arquivo CSS.
    <nav className="navbar">
      
      {/* 4. Bloco que envolve a identidade visual ou logo do site. */}
      <div className="navbar-logo">
        {/* Ao clicar em 'MY TRAVEL', o usuário é redirecionado para a página inicial (raiz: "/") */}
        <Link to="/">MY TRAVEL</Link>
      </div>
      
      {/* 5. Bloco contêiner que agrupa todos os links principais de navegação. */}
      <div className="navbar-links">
        {/* Link que direciona para a página inicial, que neste projeto é o 'Feed' de viagens */}
        <Link to="/" className="nav-item">Feed</Link>
        
        {/* Link que direciona para a página de painel de controle ou estatísticas ('/dashboard') */}
        <Link to="/dashboard" className="nav-item">Dashboard</Link>
        
        {/* Link que direciona para o formulário de criação de conteúdo ('/postar').
            Note que ele ganha uma classe extra 'btn-login', provavelmente para estilizado como um botão em destaque. */}
        <Link to="/postar" className="nav-item btn-login">Nova Postagem</Link>
      </div>
      
    </nav>
  )
}

// 6. Exporta o componente para que ele possa ser importado e exibido no layout principal do seu aplicativo (geralmente no App.jsx).
export default Navbar
