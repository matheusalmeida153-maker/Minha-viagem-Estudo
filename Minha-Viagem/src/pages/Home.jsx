// 1. IMPORTAÇÕES DE HOOKS E CONTEXTOS
import { useContext, useState, useEffect } from 'react'
import { GlobalContext } from '../contexts/GlobalContext' // Contexto para compartilhar posts e usuário logado
import Navbar from '../components/Navbar'
import './Home.css'

function Home() {
    // Puxa do contexto global a lista de posts, a função para atualizá-los e o nome do usuário logado
    const { posts, setPosts, usuario } = useContext(GlobalContext)
    
    // Armazena os textos digitados nos campos de comentários organizados por ID de post { [postId]: 'texto' }
    const [comentarioInput, setComentarioInput] = useState({})
    
    // Controla qual post está em modo de edição (armazena o ID ou null se nenhum estiver sendo editado)
    const [idPostEditando, setIdPostEditando] = useState(null)
    
    // Armazena temporariamente os novos valores textuais inseridos durante uma edição
    const [valoresEditando, setValoresEditando] = useState({ 
        origem: '', 
        destino: '', 
        legenda: '',
        tempoEstadia: '',
        valorGasto: ''
    })

    // 2. OPERAÇÃO READ (BUSCAR POSTS DA API)
    useEffect(() => {
        async function carregarPostsDoBanco() {
            try {
                const resposta = await fetch('http://localhost:3000/posts')
                const dados = await resposta.json()
                setPosts(dados) // Atualiza o estado global com os dados recebidos do backend
            } catch (erro) {
                console.error("Erro ao carregar feed do banco de dados:", erro)
            }
        }
        carregarPostsDoBanco()
    }, [setPosts])

    // 3. LÓGICA DE COMENTÁRIOS (SISTEMA LOCAL)
    function lidarComentario(e, id) {
        e.preventDefault()
        const textoComentario = comentarioInput[id]
        if (!textoComentario) return // Se o campo estiver vazio, cancela o envio

        const novosPosts = posts.map(post => {
            if (post.id === id) {
                const novoComentario = {
                    id: Date.now(), // Cria um identificador único com base no milissegundo atual
                    autor: usuario || "Viajante", // Se o usuário não estiver logado, assume "Viajante"
                    texto: textoComentario
                }
                // Adiciona o novo comentário ao array de comentários já existente no post
                return { ...post, comentarios: [...(post.comentarios || []), novoComentario] }
            }
            return post
        })
        setPosts(novosPosts) // Atualiza o estado visual
        setComentarioInput({ ...comentarioInput, [id]: '' }) // Limpa o input específico deste post
    }

    // Formata números para o formato monetário brasileiro (R$)
    function numberToBRL(valor) {
        if (!valor) return '';
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(valor);
    }

    // 4. OPERAÇÃO DELETE (EXCLUIR POST DA API)
    async function excluirPost(id) {
        const confirmar = window.confirm("Tem certeza que deseja excluir esta postagem?")
        if (!confirmar) return

        try {
            const resposta = await fetch(`http://localhost:3000/posts/${id}`, {
                method: 'DELETE' // Envia a requisição de deleção para a rota correspondente
            })
            if (resposta.ok) {
                // Filtra o array removendo o post deletado da tela instantaneamente
                setPosts(posts.filter((post) => post.id !== id))
            } else {
                alert("Erro ao excluir o post do banco de dados.")
            }
        } catch (erro) {
            console.error("Erro na exclusão:", erro)
        }
    }

    // 5. OPERAÇÃO UPDATE (EDITAR POST NA API)
    // Preenche as caixas de formulário internas com os dados atuais do post clicado
    function iniciarEdicao(post) {
        setIdPostEditando(post.id)
        setValoresEditando({
            origem: post.origem,
            destino: post.destino,
            legenda: post.legenda,
            tempoEstadia: post.tempoEstadia || '',
            valorGasto: post.valorGasto || ''
        })
    }

    // Cancela o modo de edição limpando os estados de formulário temporários
    function cancelarEdicao() {
        setIdPostEditando(null)
        setValoresEditando({ origem: '', destino: '', legenda: '', tempoEstadia: '', valorGasto: '' })
    }

    // Envia os dados alterados para a API através do método PATCH
    async function salvarEdicao(id) {
        if (!valoresEditando.origem.trim() || !valoresEditando.destino.trim() || !valoresEditando.legenda.trim()) {
            alert("Os campos Origem, Destino e Relato são obrigatórios!")
            return
        }

        // Limpa formatações em string para garantir que salve apenas um número Decimal puro no banco de dados
        let valorTratado = valoresEditando.valorGasto
        if (typeof valorTratado === 'string') {
            const apenasNumeros = valorTratado.replace(/[^\d,.-]/g, '').replace(',', '.')
            valorTratado = apenasNumeros.trim() ? parseFloat(apenasNumeros) || null : null
        }

        const dadosAtualizados = {
            origem: valoresEditando.origem,
            destino: valoresEditando.destino,
            legenda: valoresEditando.legenda,
            tempoEstadia: valoresEditando.tempoEstadia || null,
            valorGasto: valorTratado
        }

        try {
            const resposta = await fetch(`http://localhost:3000/posts/${id}`, {
                method: 'PATCH', // Atualização parcial dos dados fornecidos
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dadosAtualizados)
            })

            if (resposta.ok) {
                // Mescla os novos dados alterados dentro da lista existente do React para atualizar o visual
                const postsAtualizados = posts.map(post => {
                    if (post.id === id) return { ...post, ...dadosAtualizados }
                    return post
                })
                setPosts(postsAtualizados)
                cancelarEdicao() // Desativa o modo edição da tela
            } else {
                alert("Erro ao salvar as alterações no banco de dados.")
            }
        } catch (erro) {
            console.error("Erro na atualização:", erro)
            alert("Não foi possível conectar ao servidor.")
        }
    }

    // 6. ESTRUTURA VISUAL DO FEED
    return (
        <div className="home-container">
            <Navbar />
            <div className="feed-content">
                <h2>Feed de Viagens</h2>
                
                {/* Condicional para feed vazio */}
                {posts.length === 0 ? (
                    <div className="no-posts-box">
                        <p className="no-posts">Nenhuma viagem compartilhada ainda.</p>
                        <p className="no-posts-sub">Seja o primeiro a contar sua aventura!</p>
                    </div>
                ) : (
                    posts.map(post => (
                        <div key={post.id} className="post-card">
                            
                            {/* BOTÕES DE GERENCIAMENTO (EDITAR E EXCLUIR) */}
                            <div className="post-actions-container">
                                {idPostEditando !== post.id && (
                                    <button onClick={() => iniciarEdicao(post)} className="btn-acao btn-editar" title="Editar">✏️</button>
                                )}
                                <button onClick={() => excluirPost(post.id)} className="btn-acao btn-excluir" title="Excluir">🗑️</button>
                            </div>

                            {/* CABEÇALHO DO POST */}
                            <div className="post-header">
                                <span className="post-author">@{post.autor}</span>
                                
                                {/* Alterna entre os inputs de edição ou o texto normal de rotas */}
                                {idPostEditando === post.id ? (
                                    <div className="post-route-edit">
                                        <input type="text" value={valoresEditando.origem} onChange={(e) => setValoresEditando({ ...valoresEditando, origem: e.target.value })} placeholder="Origem" />
                                        <span className="route-arrow">➔</span>
                                        <input type="text" value={valoresEditando.destino} onChange={(e) => setValoresEditando({ ...valoresEditando, destino: e.target.value })} placeholder="Destino" />
                                    </div>
                                ) : (
                                    <div className="post-route">
                                        <span className="route-origin">🛫 {post.origem}</span>
                                        <span className="route-arrow">➔</span>
                                        <span className="route-destination">🛬 {post.destino}</span>
                                    </div>
                                )}
                            </div>

                            {/* ETIQUETAS DE INFORMAÇÕES ADICIONAIS (TEMPO E CUSTO) */}
                            {idPostEditando === post.id ? (
                                <div className="post-details-badge-edit" style={{ display: 'flex', gap: '10px', margin: '10px 15px', justifyContent: 'space-around' }}>
                                    <input 
                                        type="text" 
                                        style={{ background: '#0f172a', border: '1px solid #334155', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', width: '45%' }}
                                        value={valoresEditando.tempoEstadia} 
                                                                        // Continuação dos inputs controlados dentro do modo de edição...
                                onChange={(e) => setValoresEditando({ ...valoresEditando, tempoEstadia: e.target.value })} 
                                placeholder="⏱️ Ex: 5 dias"
                            />
                            {/* Campo de edição para o valor gasto na viagem */}
                            <input 
                                type="text" 
                                style={{ background: '#0f172a', border: '1px solid #334155', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', width: '45%' }}
                                value={valoresEditando.valorGasto} 
                                // Atualiza o estado temporário do valor gasto preservando os outros campos digitados
                                onChange={(e) => setValoresEditando({ ...valoresEditando, valorGasto: e.target.value })} 
                                placeholder="💰 Ex: 1500"
                            />
                        </div>
                    ) : (
                        // MODO DE VISUALIZAÇÃO: Se não estiver editando, avalia se existem dados adicionais para exibir
                        (post.tempoEstadia || post.valorGasto) && (
                            <div className="post-details-badge">
                                {/* Exibe o tempo de estadia se ele existir no objeto do post */}
                                {post.tempoEstadia && <span>⏱️ <strong>Duração:</strong> {post.tempoEstadia}</span>}
                                {/* Exibe o valor gasto formatado em R$ pela função auxiliar se ele existir */}
                                {post.valorGasto && <span>💰 <strong>Investimento:</strong> {numberToBRL(post.valorGasto)}</span>}
                            </div>
                        )
                    )}
                    
                    {/* GALERIA DE MÍDIAS DO POST */}
                    {/* Se o post possuir um array de mídias e ele não estiver vazio, faz a renderização */}
                    {post.midias && post.midias.length > 0 && (
                        <div className="post-media-gallery">
                            {post.midias.map((midia, index) => (
                                // Verifica o tipo de arquivo para renderizar a tag HTML correta
                                midia.tipo === 'video' ? (
                                    <video key={index} src={midia.url} controls className="post-media-item" />
                                ) : (
                                    <img key={index} src={midia.url} alt="Mídia da viagem" className="post-media-item" />
                                )
                            ))}
                        </div>
                    )}
                    
                    {/* CORPO DO POST: LEGENDA, BOTÕES DE SALVAMENTO E COMENTÁRIOS */}
                    <div className="post-body">
                        {/* Se o post atual for o que está sendo editado, exibe a caixa de edição de legenda */}
                        {idPostEditando === post.id ? (
                            <div className="post-caption-edit-box">
                                <textarea 
                                    className="input-legenda-edit" 
                                    value={valoresEditando.legenda} 
                                    onChange={(e) => setValoresEditando({ ...valoresEditando, legenda: e.target.value })} 
                                    placeholder="Edite seu relato..." 
                                />
                                {/* Botões para confirmar as alterações na API ou cancelar */}
                                <div className="edit-box-buttons">
                                    <button className="btn-salvar-edit" onClick={() => salvarEdicao(post.id)}>Salvar</button>
                                    <button className="btn-cancelar-edit" onClick={cancelarEdicao}>Cancelar</button>
                                </div>
                            </div>
                        ) : (
                            // Se não estiver editando, exibe a legenda tradicional com o @ do autor em negrito
                            <p className="post-caption"><strong>@{post.autor}:</strong> {post.legenda}</p>
                        )}

                        {/* LISTAGEM DOS COMENTÁRIOS DESTE POST */}
                        <div className="post-comments-section">
                            {/* Garante que se o campo 'comentarios' vier nulo/indefinido, use um array vazio para não quebrar o .map */}
                            {(post.comentarios || []).map(com => (
                                <p key={com.id} className="comment-item"><strong>@{com.autor}:</strong> {com.texto}</p>
                            ))}
                        </div>

                        {/* FORMULÁRIO DE ENVIO DE NOVO COMENTÁRIO */}
                        <form onSubmit={(e) => lidarComentario(e, post.id)} className="comment-form">
                            <input 
                                type="text" 
                                placeholder="Adicione um comentário..." 
                                // Vincula o valor do input ao estado dinâmico comentárioInput correspondente ao ID deste post
                                value={comentarioInput[post.id] || ''} 
                                onChange={(e) => setValoresEditandoMudarComentario(e, post.id)}
                                onChange={(e) => setComentarioInput({ ...comentarioInput, [post.id]: e.target.value })} 
                            />
                            <button type="submit">Enviar</button>
                        </form>
                    </div>
                </div>
            ))
        )}
    </div>
</div>
)
}

export default Home;
