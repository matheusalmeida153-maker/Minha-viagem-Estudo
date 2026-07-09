// 1. Importa os Hooks essenciais do React para gerenciar estado interno e consumir contexto global.
import { useState, useContext } from 'react'

// 2. Importa o hook 'useNavigate' do react-router-dom, usado para redirecionar o usuário de página via código.
import { useNavigate } from 'react-router-dom'

// 3. Importa o Contexto Global que criamos para pegar os dados compartilhados (como o nome do usuário).
import { GlobalContext } from '../contexts/GlobalContext'

// 4. Importa a barra de navegação para que ela apareça no topo desta tela.
import Navbar from '../components/Navbar'

// 5. Importa o arquivo CSS para aplicar a estilização visual do formulário.
import './CriarPost.css'

function CriarPost() {
    // 6. CONSUMO DO CONTEXTO GLOBAL: Puxa os estados e funções daquela "nuvem" que criamos no GlobalContext.
    const { posts, setPosts, usuario } = useContext(GlobalContext)

    // 7. ESTADOS DO FORMULÁRIO (useState): Cria estados locais para controlar cada campo que o usuário digitar ou selecionar.
    const [arquivos, setArquivos] = useState([]) // Guarda a lista de arquivos (fotos/vídeos) selecionados
    const [origem, setOrigem] = useState('')       // Guarda o texto da cidade de origem
    const [destino, setDestino] = useState('')     // Guarda o texto do destino
    const [valorGasto, setValorGasto] = useState('') // Guarda o valor financeiro digitado
    const [tempoEstadia, setTempoEstadia] = useState('') // Guarda o tempo de permanência (ex: 7 dias)
    const [legenda, setLegenda] = useState('')     // Guarda o relato principal da viagem

    // 8. Inicializa a função de navegação para podermos mudar de página após o salvamento bem-sucedido.
    const navigate = useNavigate()

    // 9. FUNÇÃO DE VALIDAÇÃO DE MÍDIAS: Roda sempre que o usuário seleciona arquivos no input 'file'.
    function lidarComMidias(e) {
        // Converte o objeto de arquivos nativo do HTML em um Array JavaScript manipulável.
        const arquivosSelecionados = Array.from(e.target.files)
        
        // Regra de negócio: Se o usuário tentar enviar mais de 20 arquivos, exibe um alerta e barra a ação.
        if (arquivosSelecionados.length > 20) {
            alert("Você pode selecionar no máximo 20 arquivos (imagens ou vídeos).")
            e.target.value = "" // Reseta o campo visualmente
            return
        }

        // Se passar na validação, guarda os arquivos selecionados no estado local.
        setArquivos(arquivosSelecionados)
    }

    // 10. OPERAÇÃO "CREATE" DO CRUD (Integração Front-Back): Função assíncrona executada ao enviar o formulário.
    async function salvarPost(e) {
        e.preventDefault() // Impede o comportamento padrão do HTML de recarregar a página inteira
    
        // Mapeia (.map) a lista de arquivos originais para criar uma nova estrutura de dados para o banco.
        // Assume que as mídias estarão em uma pasta pública '/imgs/' baseada apenas no nome do arquivo enviado.
        const midiasFormatadas = arquivos.map(arquivo => ({
            url: `/imgs/${arquivo.name}`,
            // Se o tipo do arquivo começar com 'video/', classifica como 'video', senão vira 'imagem'
            tipo: arquivo.type.startsWith('video/') ? 'video' : 'imagem'
        }))

        // Monta o objeto final com os dados limpos que o backend espera receber.
        const dadosPost = {
            autor: usuario || "Viajante Anônimo", // Usa o nome vindo do Contexto Global, ou um texto padrão
            origem: origem,
            destino: destino,
            // Limpa formatações de moeda (R$, espaços) usando Regex e converte a vírgula em ponto para virar um número válido (float)
            valorGasto: valorGasto ? parseFloat(valorGasto.replace(/[^\d,.-]/g, '').replace(',', '.')) || null : null,
            tempoEstadia: tempoEstadia,
            legenda: legenda,
            midias: midiasFormatadas
        }
    
        try {
            // CONEXÃO COM O BACKEND: Faz uma requisição HTTP via POST para salvar os dados na API local (JSON Server ou NodeJS)
            const resposta = await fetch('http://localhost:3000/posts', {
                method: 'POST', // Tipo de método HTTP para criar registros
                headers: {
                    'Content-Type': 'application/json' // Avisa o servidor que estamos enviando dados em formato JSON
                },
                body: JSON.stringify(dadosPost) // Transforma o objeto JavaScript em uma string de texto JSON
            })
    
            // Se o backend responder com sucesso (status entre 200 e 299)
            if (resposta.ok) {
                navigate('/') // Redireciona o usuário imediatamente de volta para o Feed (Home)
            } else {
                alert("Erro ao publicar post no banco de dados.")
            }
        } catch (erro) {
            // Trata erros de rede (ex: se o servidor backend estiver desligado)
            console.error("Erro na conexão:", erro)
        }
    }

    return (
        <div className="postar-container">
            {/* Renderiza a Navbar no topo da página */}
            <Navbar />
            
            <div className="postar-content">
                <h2>Compartilhe sua Rota</h2>
                
                {/* O formulário intercepta o envio disparando a nossa função 'salvarPost' */}
                <form onSubmit={salvarPost} className="postar-form">
                    
                    {/* Linha dupla de inputs (Origem e Destino) */}
                    <div className="form-row">
                        <div className="form-group">
                            <label>Local de Origem (Saindo de):</label>
                            <input 
                                type="text" 
                                placeholder="Ex: São Paulo - SP" 
                                value={origem} // Vincula o valor visual ao estado 'origem'
                                onChange={(e) => setOrigem(e.target.value)} // Atualiza o estado a cada letra digitada
                                required // Campo obrigatório
                            />
                        </div>

                        <div className="form-group">
                            <label>Local de Destino (Indo para):</label>
                            <input 
                                type="text" 
                                placeholder="Ex: Paris - França" 
                                value={destino}
                                onChange={(e) => setDestino(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* Linha dupla de inputs Opcionais (Valor e Tempo) */}
                    <div className="form-row">
                        <div className="form-group">
                            <label>Valor Gasto Total (Opcional):</label>
                            <input 
                                type="text" 
                                placeholder="Ex: R$ 2.500,00" 
                                value={valorGasto}
                                onChange={(e) => setValorGasto(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label>Tempo de Estadia (Opcional):</label>
                            <input 
                                type="text" 
                                placeholder="Ex: 7 dias / 2 semanas" 
                                value={tempoEstadia}
                                onChange={(e) => setTempoEstadia(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Campo de Upload de Arquivos */}
                    <div className="form-group">
                        <label>Fotos e Vídeos da Viagem (Máximo 20):</label>
                        <input 
                            type="file" 
                            accept="image/*,video/*" // Filtra para aceitar apenas imagens e vídeos no seletor
                            multiple // Permite selecionar mais de um arquivo de uma vez
                            onChange={lidarComMidias} // Chama a função de validação de quantidade
                            required
                        />
                        {/* Renderização Condicional: Se houver arquivos selecionados, exibe o contador em texto */}
                        {arquivos.length > 0 && (
                            <span className="midias-count">🔄 {arquivos.length} arquivo(s) selecionado(s)</span>
                        )}

                        {/* RENDERIZAÇÃO DE LISTA (.map): Cria uma mini-galeria de pré-visualização das mídias */}
                        <div className="preview-galeria">
                            {arquivos.map((arquivo, index) => (
                                // Cada item gerado precisa de uma propriedade 'key' única, aqui usamos o índice do array
                                <div key={index} className="preview-item">
                                    {/* Se for um vídeo, renderiza a tag <video>, senão renderiza a tag <img> */}
                                    {arquivo.type.startsWith('video/') ? (
                                        <video src={`/imgs/${arquivo.name}`} className="preview-media" muted />
                                    ) : (
                                        <img src={`/imgs/${arquivo.name}`} alt={arquivo.name} className="preview-media" />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Campo de Texto Grande para o Relato */}
                     {/* Campo de formulário em bloco para o relato escrito */}
                     <div className="form-group">
                        {/* Rótulo textual que indica ao usuário o que deve ser escrito no campo abaixo */}
                        <label>Relato da Viagem:</label>
                        
                        {/* Caixa de texto de múltiplas linhas ideal para textos longos (comentários, descrições, etc.) */}
                        <textarea 
                            placeholder="Como foi a experiência? Compartilhe dicas..." // Texto de instrução acinzentado que some ao digitar
                            value={legenda} // Controlado pelo React: exibe em tempo real o valor atualizado do estado 'legenda'
                            onChange={(e) => setLegenda(e.target.value)} // Captura cada letra digitada pelo usuário e atualiza o estado correspondente
                            required // Torna o preenchimento deste campo obrigatório para permitir o envio do formulário
                        />
                    </div>

                    {/* Botão de envio principal. O tipo 'submit' faz com que, ao ser clicado, a função 'onSubmit' (salvarPost) do <form> seja disparada */}
                    <button type="submit" className="btn-postar">Publicar no Feed</button>
                
                {/* Fechamento da tag de formulário HTML */}
                </form>
            
            {/* Fechamento da div de conteúdo interno (.postar-content) */}
            </div>
        
        {/* Fechamento da div contêiner principal da página (.postar-container) */}
        </div>
    )
}

// Exportação padrão do componente para permitir seu uso no gerenciador de rotas da aplicação
export default CriarPost

