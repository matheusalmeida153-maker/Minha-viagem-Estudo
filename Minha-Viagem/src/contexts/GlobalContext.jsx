import { createContext, useState } from "react";

// 1. Cria o Contexto em si. Ele funciona como uma "caixa" ou "nuvem" vazia 
// que futuramente vai guardar e compartilhar os dados entre os componentes.
export const GlobalContext = createContext();

// 2. Cria o componente Provedor (Provider). É ele quem vai envelopar a aplicação
// e de fato gerenciar e distribuir as informações globais.
// A prop '{children}' representa todos os componentes filhos que vão ficar dentro dele.
export const GlobalContextProvider = ({ children }) => {
    
    // 3. Define um estado global para o usuário.
    // Começa com o valor padrão "Lúcio Fernando" e disponibiliza a função 'setUsuario' para alterá-lo.
    const [usuario, setUsuario] = useState("Lúcio Fernando");
    
    // 4. Define um estado global para a lista de posts.
    // Começa como um array vazio '[]' e disponibiliza a função 'setPosts' para adicionar ou remover posts.
    const [posts, setPosts] = useState([]);

    return (
        // 5. O '.Provider' ativa a transmissão dos dados.
        // Na prop 'value', passamos um objeto com tudo o que queremos que a aplicação inteira acesse:
        // as variáveis com os dados atuais e as funções para atualizar esses dados.
        <GlobalContext.Provider value={{
                usuario, setUsuario, posts, setPosts
            }}>
            
            {/* 6. Renderiza os componentes filhos aqui dentro. 
                Isso garante que qualquer componente envelopado por este Provider 
                consiga consumir os dados acima usando o hook 'useContext(GlobalContext)'. */}
            {children}
            
        </GlobalContext.Provider>
    );
};