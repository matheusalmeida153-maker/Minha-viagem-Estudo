// 1. IMPORTAÇÕES DA BIBLIOTECA DE ROTAS
// 'createBrowserRouter' é o método recomendado pelo React Router v6 para configurar rotas 
// baseadas no histórico do navegador (DOM), habilitando também novos recursos de carregamento de dados.
import { createBrowserRouter } from "react-router-dom"; 

// 2. IMPORTAÇÕES DAS PÁGINAS DO SEU PROJETO
import Home from "../pages/Home";           // Página do Feed de Viagens (tela principal)
import CriarPost from "../pages/CriarPost";   // Página do formulário para criar novas postagens
import Dashboard from "../pages/Dashboard";   // Página de estatísticas e gráficos da comunidade

// 3. CONFIGURAÇÃO DA TABELA DE ROTEAMENTO
// Aqui você cria um array de objetos, onde cada objeto mapeia um endereço web a uma página React.
const router = createBrowserRouter([
    { 
        path: "/",          // Caminho da página inicial (raiz do site)
        element: <Home />    // Componente que será exibido quando o usuário acessar "://seusite.com"
    },
    { 
        path: "/postar",    // Caminho para adicionar conteúdo
        element: <CriarPost /> // Exibido ao acessar "://seusite.compostar" (o link do botão "Nova Postagem")
    },
    { 
        path: "/dashboard", // Caminho para o painel de estatísticas
        element: <Dashboard /> // Exibido ao acessar "://seusite.comdashboard"
    } 
]);

// 4. EXPORTAÇÃO
// Exporta a configuração para que ela seja injetada no ponto de entrada principal do app (geralmente no main.jsx ou App.jsx).
export default router;