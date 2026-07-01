// 1. IMPORTAÇÕES
// 'useEffect' serve para executar código após o componente carregar (como chamadas de API).
// 'useState' gerencia estados (variáveis dinâmicas que fazem a tela atualizar ao mudarem).
import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar' // Importa a barra de navegação criada anteriormente
import './Dashboard.css' // Importa o arquivo de estilização específico deste painel

function Dashboard() {
    // 2. ESTADOS DO COMPONENTE
    // 'dados' armazena o objeto JSON retornado pelo servidor (inicia vazio como null).
    const [dados, setDados] = useState(null)
    // 'carregando' indica se a requisição da API ainda está rodando (inicia como true).
    const [carregando, setCarregando] = useState(true)

    // 3. BUSCA DE DADOS (API)
    // O useEffect roda apenas UMA vez logo quando a página abre, por causa do array vazio [] no final.
    useEffect(() => {
        async function buscarDadosDashboard() {
            try {
                // Faz uma requisição HTTP assíncrona para o servidor local backend
                const resposta = await fetch('http://localhost:3000/dashboard')
                // Converte a resposta bruta do servidor em um objeto manipulável no JavaScript
                const resultado = await resposta.json()
                // Guarda o objeto obtido no estado 'dados'
                setDados(resultado)
            } catch (erro) {
                // Captura e exibe no console do navegador se houver queda de rede ou erro no servidor
                console.error("Erro ao carregar dados do dashboard:", erro)
            } finally {
                // Independentemente de dar certo ou errado, desativa a tela de carregamento
                setCarregando(false)
            }
        }
        buscarDadosDashboard() // Dispara a função assíncrona criada acima
    }, [])

    // 4. FUNÇÃO AUXILIAR DE FORMATAÇÃO
    // Converte números puros (ex: 1500.5) para formato de moeda brasileira (R$ 1.500,50).
    function formatarMoeda(valor) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(valor)
    }

    // 5. TELAS CONDICIONAIS DE INTERRUPÇÃO (EARLY RETURNS)
    // Exibe esta interface temporária caso a requisição com a API ainda não tenha terminado.
    if (carregando) {
        return (
            <div className="dashboard-container">
                <Navbar />
                <div className="dashboard-content"><p className="dash-loading">Carregando estatísticas...</p></div>
            </div>
        )
    }

    // Exibe esta interface caso a API tenha falhado e a variável 'dados' permaneça nula.
    if (!dados) {
        return (
            <div className="dashboard-container">
                <Navbar />
                <div className="dashboard-content"><p className="dash-loading">Não foi possível carregar as informações.</p></div>
            </div>
        )
    }

    // 6. LÓGICA DO GRÁFICO
    // Mapeia o array de destinos e descobre qual é o maior número de visitas.
    // Usado como base matemática para que a maior barra preencha 100% da largura do gráfico de forma proporcional.
    const maxVisitas = dados.topDestinos.length > 0 ? Math.max(...dados.topDestinos.map(d => parseInt(d.visitas))) : 1;

    // 7. RENDERIZAÇÃO DA INTERFACE PRINCIPAL
    return (
        <div className="dashboard-container">
            <Navbar /> {/* Renderiza a barra de navegação no topo */}
            <div className="dashboard-content">
                <h2>Dashboard da Comunidade</h2>
                
                {/* BLOCO DE CARDS INFORMATIVOS SUPERIORES */}
                <div className="dashboard-cards-grid">
                    {/* Card 1: Quantidade de postagens totais no banco */}
                    <div className="dash-card">
                        <h3>Total de Posts</h3>
                        <p className="dash-card-number">{dados.totalPosts}</p>
                        <span>Viagens registradas</span>
                    </div>
                    {/* Card 2: Exibe o gasto médio formatado em R$ com destaque em azul (text-sky) */}
                    <div className="dash-card">
                        <h3>Média de Gasto</h3>
                        <p className="dash-card-number text-sky">{formatarMoeda(dados.mediaGastoViagem)}</p>
                        <span>Por aventura cadastrada</span>
                    </div>
                    {/* Card 3: Exibe o gasto total acumulado com destaque em verde (text-green) */}
                    <div className="dash-card">
                        <h3>Movimentação Total</h3>
                        <p className="dash-card-number text-green">{formatarMoeda(dados.gastoTotalComunidade)}</p>
                        <span>Injetados no turismo</span>
                    </div>
                </div>

                {/* SEÇÃO INFERIOR: GRÁFICOS E RANKINGS LADO A LADO */}
                <div className="dashboard-charts-sections">
                    
                    {/* SEÇÃO DO GRÁFICO DE BARRAS HORIZONTAIS */}
                    <div className="chart-box">
                        <h3>🔥 Top 5 Destinos Mais Visitados</h3>
                        <div className="bar-chart-container">
                            {/* Operador ternário: se o array estiver vazio, mostra erro; caso contrário, desenha as barras */}
                            {dados.topDestinos.length === 0 ? (
                                <p className="no-data-msg">Nenhum dado disponível</p>
                            ) : (
                                // Mapeia os dados recebidos e cria uma linha para cada destino
                                dados.topDestinos.map((dest, i) => {
                                    // Calcula dinamicamente a largura que a barra terá em porcentagem (de 0% a 100%)
                                    const porcentagemLargura = (parseInt(dest.visitas) / maxVisitas) * 100;
                                    return (
                                        <div key={i} className="chart-row">
                                            {/* Nome da cidade destino */}
                                            <span className="chart-label">{dest.destino}</span>
                                            <div className="chart-bar-wrapper">
                                                {/* Aplica a largura calculada diretamente na propriedade style inline do CSS */}
                                                <div className="chart-bar" style={{ width: `${porcentagemLargura}%` }}>
                                                    {/* Mostra a quantidade numérica dentro da barra */}
                                                    <span className="chart-bar-value">{dest.visitas}</span>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })
                            )}
                        </div>
                    </div>

                    {/* SEÇÃO DA LISTA DE CIDADES DE ORIGEM */}
                    <div className="chart-box">
                        <h3>🛫 Principais Cidades de Origem</h3>
                        <ul className="origens-ranking-list">
                            {dados.topOrigens.length === 0 ? (
                                <p className="no-data-msg">Nenhum dado disponível</p>
                            ) : (
                                // Mapeia o ranking de origens transformando cada item em uma tag <li> de lista
                                dados.topOrigens.map((orig, i) => (
                                    <li key={i} className="origem-list-item">
                                        {/* Insere uma medalha/bolinha numérica com a posição no ranking (Índice + 1) */}
                                        <div className="origem-rank-badge">{i + 1}</div>
                                        {/* Nome do local de origem */}
                                        <span className="origem-name">{orig.origem}</span>
                                        {/* Texto adaptável no plural ou singular dependendo do valor retornado */}
                                        <span className="origem-count">
                                            {orig.quantidade} {parseInt(orig.quantidade) === 1 ? 'viajante' : 'viajantes'}
                                        </span>
                                    </li>
                                ))
                            )}
                        </ul>
                    </div>

                </div>
            </div>
        </div>
    )
}

export default Dashboard