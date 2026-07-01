// 1. IMPORTAÇÕES NATIVAS DO REACT E DA DOM
// 'createRoot' é o método do React 18+ encarregado de inicializar e renderizar a árvore de componentes na página web.
import { createRoot } from 'react-dom/client'

// Importa os estilos globais do projeto (como resets de margem, cores de fundo do body, etc.).
import './index.css'

// 2. IMPORTAÇÕES DE ROTEAMENTO E ESTADO GLOBAL
// 'RouterProvider' é o componente que recebe a nossa configuração de rotas e ativa a navegação no app.
import { RouterProvider } from 'react-router-dom'

// Importa o arquivo de configuração de caminhos/URLs que você criou anteriormente.
import router from './router/routes.jsx'

// Importa o provedor de contexto que vai permitir que a 'Home' e o 'Dashboard' compartilhem a mesma lista de posts.
import { GlobalContextProvider } from './contexts/GlobalContext.jsx'

// NOTA: O 'import { ReactDOM } from 'react'' comentado foi deixado de lado porque o 'createRoot' já resolve tudo.

// 3. INICIALIZAÇÃO E RENDERIZAÇÃO DO APP
// Procura a div com id 'root' no seu arquivo index.html e renderiza o ecossistema React dentro dela.
createRoot(document.getElementById('root')).render(
  
  /* Primeiro nível: Envelopa o app com o Contexto Global. 
     Isso garante que QUALQUER página dentro dele consiga acessar a lista de posts e o usuário logado. */
  <GlobalContextProvider>
    
    {/* Segundo nível: Gerenciador de Rotas.
        CORREÇÃO: O RouterProvider deve ser auto-fechado <RouterProvider /> passando a propriedade 'router'.
        Se ele ficar aberto como estava antes, as suas páginas internas (<Home />, <Dashboard />) não serão exibidas. */}
    <RouterProvider router={router} />
    
  </GlobalContextProvider>
)