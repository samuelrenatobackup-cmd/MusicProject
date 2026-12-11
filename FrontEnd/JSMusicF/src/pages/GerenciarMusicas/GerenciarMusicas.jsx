
import { useEffect, useState } from "react";
import api from "../../services/api";
import AdminHeader from "../../components/GerenciarUsuarios/AdminHeader/AdminHeader";
import "./GerenciarMusicas.css";

function GerenciarMusicas() {
    const [pesquisa, setPesquisa] = useState("");
    const [musicas, setMusicas] = useState([]);
    const [indicacoes, setIndicacoes] = useState([]);
    const [cadastradas, setCadastradas] = useState([]);

    const [carregando, setCarregando] = useState(false);
    const [carregandoIndicacoes, setCarregandoIndicacoes] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [removendo, setRemovendo] = useState(null);
    const [erro, setErro] = useState("");

    const [musicaSelecionada, setMusicaSelecionada] = useState(null);
    const [arquivoAudio, setArquivoAudio] = useState(null);

    const [mostrarIndicacoes, setMostrarIndicacoes] = useState(true);
    const [quantidadeExibida, setQuantidadeExibida] = useState(10);

    // CARREGAR MÚSICAS CADASTRADAS
    async function carregarCadastradas() {
        try {
            const resposta = await api.get("/Musica");
            setCadastradas(resposta.data);
        } catch (error) {
            console.error("Erro ao carregar músicas cadastradas:", error);
        }
    }

    // CARREGAR INDICAÇÕES
    async function carregarIndicacoes() {
        try {
            setCarregandoIndicacoes(true);

            const resposta = await api.get("/IndicacaoMusica");

            const pendentes = resposta.data.filter(
                item => item.status === "Pendente"
            );

            setIndicacoes(pendentes);
        } catch (error) {
            console.error("Erro ao carregar indicações:", error);
            setErro("Não foi possível carregar as indicações.");
        } finally {
            setCarregandoIndicacoes(false);
        }
    }

    useEffect(() => {
        carregarCadastradas();
        carregarIndicacoes();
    }, []);

    // PESQUISAR NO SPOTIFY
    async function pesquisarMusicas() {
        if (!pesquisa.trim()) {
            setErro("Digite o nome de uma música, artista, álbum ou gênero.");
            return;
        }

        try {
            setCarregando(true);
            setErro("");
            setMusicas([]);
            setMostrarIndicacoes(false);

            const resposta = await api.get("/Spotify/pesquisar", {
                params: {
                    pesquisa: pesquisa.trim(),
                    limite: 10
                }
            });

            setMusicas(resposta.data);

            if (resposta.data.length === 0) {
                setErro("Nenhuma música encontrada.");
            }
        } catch (error) {
            console.error("Erro ao pesquisar músicas:", error);

            setErro(
                typeof error.response?.data === "string"
                    ? error.response.data
                    : error.response?.data?.message ||
                      "Não foi possível consultar o Spotify."
            );
        } finally {
            setCarregando(false);
        }
    }

    // FORMATAR DURAÇÃO
    function formatarDuracao(ms) {
        const segundos = Math.floor((ms || 0) / 1000);
        const minutos = Math.floor(segundos / 60);
        const resto = segundos % 60;

        return `${minutos}:${String(resto).padStart(2, "0")}`;
    }

    // VERIFICAR STATUS DA MÚSICA
    function obterStatus(musica) {
        const existente = cadastradas.find(
            item => item.spotifyId === musica.spotifyId
        );

        if (!existente) return "adicionar";
        if (!existente.urlAudio) return "sem-audio";

        return "cadastrada";
    }

    // ABRIR MODAL
    function abrirModal(musica) {
        const existente = cadastradas.find(
            item => item.spotifyId === musica.spotifyId
        );

        setMusicaSelecionada({
            ...musica,
            existente
        });

        setArquivoAudio(null);
        setErro("");
    }

    // FECHAR MODAL
    function fecharModal() {
        if (salvando) return;

        setMusicaSelecionada(null);
        setArquivoAudio(null);
        setErro("");
    }

    // CADASTRAR OU ATUALIZAR MÚSICA
    async function salvarMusica(e) {
        e.preventDefault();

        if (!musicaSelecionada) return;

        const existente = musicaSelecionada.existente;
        const atualizarAudio = Boolean(existente);

        if (atualizarAudio && !arquivoAudio) {
            setErro("Selecione um arquivo de áudio para atualizar.");
            return;
        }

        try {
            setSalvando(true);
            setErro("");

            const dados = new FormData();

            if (atualizarAudio) {
                dados.append("Audio", arquivoAudio);

                await api.put(
                    `/Musica/${existente.idMusica}/audio`,
                    dados
                );
            } else {
                dados.append("SpotifyId", musicaSelecionada.spotifyId);
                dados.append("Nome", musicaSelecionada.nome);

                const artistas = Array.isArray(musicaSelecionada.artistas)
                    ? musicaSelecionada.artistas
                    : (musicaSelecionada.artistas || "").split(",");

                artistas.forEach(artista => {
                    dados.append("Artistas", artista.trim());
                });

                dados.append("Album", musicaSelecionada.album || "");
                dados.append("UrlImagem", musicaSelecionada.urlImagem || "");
                dados.append("SpotifyUrl", musicaSelecionada.spotifyUrl || "");
                dados.append(
                    "DuracaoMs",
                    String(musicaSelecionada.duracaoMs || 0)
                );

                if (arquivoAudio) {
                    dados.append("Audio", arquivoAudio);
                }

                await api.post("/Musica", dados);
            }

            // APROVAR INDICAÇÃO, SE EXISTIR
            if (musicaSelecionada.idIndicacao) {
                await api.put(
                    `/IndicacaoMusica/${musicaSelecionada.idIndicacao}/status`,
                    { status: "Aprovada" }
                );
            }

            await carregarCadastradas();
            await carregarIndicacoes();

            setMusicaSelecionada(null);
            setArquivoAudio(null);
            setErro("");

        } catch (error) {
            console.error("Erro ao salvar música:", error);

            setErro(
                typeof error.response?.data === "string"
                    ? error.response.data
                    : error.response?.data?.message ||
                      "Não foi possível salvar a música."
            );
        } finally {
            setSalvando(false);
        }
    }

    // REMOVER INDICAÇÃO
    async function removerIndicacao(id) {
        if (!window.confirm("Deseja realmente remover esta indicação?")) {
            return;
        }

        try {
            setRemovendo(id);
            setErro("");

            await api.delete(`/IndicacaoMusica/${id}`);

            setIndicacoes(atual =>
                atual.filter(item => item.idIndicacao !== id)
            );
        } catch (error) {
            console.error("Erro ao remover indicação:", error);
            setErro("Não foi possível remover a indicação.");
        } finally {
            setRemovendo(null);
        }
    }

    // VOLTAR PARA INDICAÇÕES
    function voltarIndicacoes() {
        setMusicas([]);
        setPesquisa("");
        setErro("");
        setMostrarIndicacoes(true);
    }

    const indicacoesExibidas = indicacoes.slice(0, quantidadeExibida);

    return (
        <div className="gerenciar-musicas">

            {/* CABEÇALHO ADMINISTRATIVO */}
            <AdminHeader mostrarPesquisa={false} />

            <main className="gerenciar-musicas-content">

                {/* TÍTULO */}
                <div className="gerenciar-musicas-title">
                    <h1>Gerenciar Músicas</h1>
                    <p>
                        Pesquise músicas no Spotify e adicione ao catálogo do JSMusic.
                    </p>
                </div>

                {/* PESQUISA */}
                <div className="musicas-search">
                    <input
                        type="text"
                        placeholder="Pesquise por música, artista, álbum ou gênero..."
                        value={pesquisa}
                        onChange={e => setPesquisa(e.target.value)}
                        onKeyDown={e => {
                            if (e.key === "Enter") pesquisarMusicas();
                        }}
                    />

                    <button
                        onClick={pesquisarMusicas}
                        disabled={carregando}
                    >
                        {carregando ? "Pesquisando..." : "Pesquisar"}
                    </button>
                </div>

                {/* RESULTADOS */}
                <div className="musicas-resultados">

                    <h2>
                        {mostrarIndicacoes
                            ? "Músicas indicadas pelos usuários"
                            : "Resultados da pesquisa"}
                    </h2>

                    {erro && (
                        <p className="musicas-erro">{erro}</p>
                    )}

                    {/* INDICAÇÕES */}
                    {mostrarIndicacoes && (
                        <>
                            {carregandoIndicacoes && (
                                <p>Carregando indicações...</p>
                            )}

                            {!carregandoIndicacoes &&
                                !erro &&
                                indicacoes.length === 0 && (
                                    <p>Nenhuma música pendente de indicação.</p>
                                )}

                            {!carregandoIndicacoes &&
                                indicacoesExibidas.length > 0 && (
                                    <div className="musicas-lista">

                                        {indicacoesExibidas.map(indicacao => {
                                            const musica = {
                                                ...indicacao,
                                                artistas: indicacao.artistas
                                                    ? indicacao.artistas
                                                        .split(",")
                                                        .map(a => a.trim())
                                                    : []
                                            };

                                            const status = obterStatus(musica);

                                            return (
                                                <div
                                                    className="musica-card"
                                                    key={indicacao.idIndicacao}
                                                >
                                                    <img
                                                        src={musica.urlImagem || ""}
                                                        alt={musica.nome}
                                                    />

                                                    <div className="musica-info">
                                                        <h3>{musica.nome}</h3>

                                                        <p>
                                                            {musica.artistas.join(", ")}
                                                        </p>

                                                        <span>{musica.album}</span>

                                                        <small className="indicacao-usuario">
                                                            Indicado por: {indicacao.nomeUsuario}
                                                        </small>
                                                    </div>

                                                    <span className="musica-duracao">
                                                        {formatarDuracao(musica.duracaoMs)}
                                                    </span>

                                                    {musica.spotifyUrl && (
                                                        <a
                                                            href={musica.spotifyUrl}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                        >
                                                            Spotify
                                                        </a>
                                                    )}

                                                    {status === "adicionar" && (
                                                        <button
                                                            className="btn-adicionar"
                                                            onClick={() => abrirModal({
                                                                ...musica,
                                                                idIndicacao: indicacao.idIndicacao
                                                            })}
                                                        >
                                                            Adicionar
                                                        </button>
                                                    )}

                                                    {status === "sem-audio" && (
                                                        <button
                                                            className="btn-atualizar"
                                                            onClick={() => abrirModal({
                                                                ...musica,
                                                                idIndicacao: indicacao.idIndicacao
                                                            })}
                                                        >
                                                            Adicionar áudio
                                                        </button>
                                                    )}

                                                    {status === "cadastrada" && (
                                                        <button
                                                            className="btn-atualizar"
                                                            onClick={() => abrirModal({
                                                                ...musica,
                                                                idIndicacao: indicacao.idIndicacao
                                                            })}
                                                        >
                                                            Atualizar áudio
                                                        </button>
                                                    )}

                                                    <button
                                                        className="btn-remover-indicacao"
                                                        onClick={() => removerIndicacao(indicacao.idIndicacao)}
                                                        disabled={removendo === indicacao.idIndicacao}
                                                    >
                                                        {removendo === indicacao.idIndicacao
                                                            ? "Removendo..."
                                                            : "Remover"}
                                                    </button>
                                                </div>
                                            );
                                        })}

                                    </div>
                                )}

                            {!carregandoIndicacoes &&
                                indicacoes.length > quantidadeExibida && (
                                    <button
                                        className="btn-mostrar-mais"
                                        onClick={() => setQuantidadeExibida(atual => atual + 10)}
                                    >
                                        Mostrar mais
                                    </button>
                                )}
                        </>
                    )}

                    {/* RESULTADOS DO SPOTIFY */}
                    {!mostrarIndicacoes && (
                        <>
                            {!carregando && musicas.length > 0 && (
                                <div className="musicas-lista">

                                    {musicas.map(musica => {
                                        const status = obterStatus(musica);

                                        return (
                                            <div
                                                className="musica-card"
                                                key={musica.spotifyId}
                                            >
                                                <img
                                                    src={musica.urlImagem || ""}
                                                    alt={musica.nome}
                                                />

                                                <div className="musica-info">
                                                    <h3>{musica.nome}</h3>

                                                    <p>
                                                        {(musica.artistas || []).join(", ")}
                                                    </p>

                                                    <span>{musica.album}</span>
                                                </div>

                                                <span className="musica-duracao">
                                                    {formatarDuracao(musica.duracaoMs)}
                                                </span>

                                                {musica.spotifyUrl && (
                                                    <a
                                                        href={musica.spotifyUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        Spotify
                                                    </a>
                                                )}

                                                {status === "adicionar" && (
                                                    <button
                                                        className="btn-adicionar"
                                                        onClick={() => abrirModal(musica)}
                                                    >
                                                        Adicionar
                                                    </button>
                                                )}

                                                {status === "sem-audio" && (
                                                    <button
                                                        className="btn-atualizar"
                                                        onClick={() => abrirModal(musica)}
                                                    >
                                                        Adicionar áudio
                                                    </button>
                                                )}

                                                {status === "cadastrada" && (
                                                    <button
                                                        className="btn-atualizar"
                                                        onClick={() => abrirModal(musica)}
                                                    >
                                                        Atualizar áudio
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}

                                </div>
                            )}

                            {!carregando && musicas.length === 0 && !erro && (
                                <p>
                                    Pesquise uma música, artista, álbum ou gênero
                                    para visualizar os resultados do Spotify.
                                </p>
                            )}

                            {carregando && (
                                <p>Buscando músicas no Spotify...</p>
                            )}

                            <button
                                className="btn-voltar-indicacoes"
                                onClick={voltarIndicacoes}
                            >
                                Voltar às indicações
                            </button>
                        </>
                    )}

                </div>
            </main>

            {/* MODAL DE MÚSICA */}
            {musicaSelecionada && (
                <div
                    className="modal-overlay"
                    onClick={fecharModal}
                >
                    <div
                        className="modal-musica"
                        onClick={e => e.stopPropagation()}
                    >
                        <button
                            className="modal-fechar"
                            onClick={fecharModal}
                            disabled={salvando}
                        >
                            ×
                        </button>

                        <h2>
                            {musicaSelecionada.existente
                                ? "Atualizar áudio"
                                : "Adicionar música"}
                        </h2>

                        <p className="modal-descricao">
                            Confira os dados da música e selecione o áudio, se desejar.
                        </p>

                        <div className="modal-musica-info">
                            <img
                                src={musicaSelecionada.urlImagem || ""}
                                alt={musicaSelecionada.nome}
                            />

                            <div>
                                <h3>{musicaSelecionada.nome}</h3>

                                <p>
                                    {(musicaSelecionada.artistas || []).join(", ")}
                                </p>

                                <span>{musicaSelecionada.album}</span>
                            </div>
                        </div>

                        <form onSubmit={salvarMusica}>
                            <label htmlFor="audio-musica">
                                Arquivo de áudio
                            </label>

                            <input
                                id="audio-musica"
                                type="file"
                                accept="audio/*"
                                onChange={e => {
                                    setArquivoAudio(e.target.files?.[0] || null);
                                }}
                            />

                            {arquivoAudio && (
                                <p className="arquivo-selecionado">
                                    {arquivoAudio.name}
                                </p>
                            )}

                            {!musicaSelecionada.existente && (
                                <p className="modal-aviso">
                                    O áudio é opcional. Você poderá adicioná-lo depois.
                                </p>
                            )}

                            <button
                                type="submit"
                                className="modal-salvar"
                                disabled={salvando}
                            >
                                {salvando
                                    ? "Salvando..."
                                    : musicaSelecionada.existente
                                        ? "Atualizar áudio"
                                        : "Cadastrar música"}
                            </button>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}

export default GerenciarMusicas;
