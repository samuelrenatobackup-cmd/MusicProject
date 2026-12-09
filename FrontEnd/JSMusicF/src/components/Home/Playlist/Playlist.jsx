
import { useEffect, useState } from "react";
import api from "../../../services/api";
import { usePlayer } from "../../../contexts/PlayerContext";
import "./Playlist.css";

function Playlist() {
    const [musicas, setMusicas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    const { selecionarMusica, definirFilaMusicas } = usePlayer();

    useEffect(() => {
        let ativo = true;

        async function carregarMusicas() {
            try {
                setCarregando(true);

                const resposta = await api.get("/Musica");

                if (!ativo) return;

                const disponiveis = resposta.data.filter(
                    (musica) => musica.urlAudio
                );

                setMusicas(disponiveis);
                definirFilaMusicas(disponiveis);
                setErro("");
            } catch (error) {
                console.error("Erro ao carregar músicas:", error);

                if (ativo) {
                    setErro("Não foi possível carregar as músicas.");
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        carregarMusicas();

        return () => {
            ativo = false;
        };
    }, []);

    function obterArtistas(musica) {
        if (Array.isArray(musica.artistas)) {
            return musica.artistas.join(", ");
        }

        return musica.artistas || "Artista desconhecido";
    }

    function formatarDuracao(ms) {
        if (!ms) return "—";

        const minutos = Math.floor(ms / 60000);
        const segundos = Math.floor((ms % 60000) / 1000);

        return `${minutos}:${String(segundos).padStart(2, "0")}`;
    }

    return (
        <section className="playlist-section">
            <div className="available-header">
                <div>
                    <h2>Músicas disponíveis</h2>
                    <p>Suas músicas prontas para reprodução</p>
                </div>

                <span className="available-count">
                    {musicas.length} músicas
                </span>
            </div>

            {carregando && (
                <p className="available-message">
                    Carregando músicas...
                </p>
            )}

            {!carregando && erro && (
                <p className="available-message available-error">
                    {erro}
                </p>
            )}

            {!carregando && !erro && musicas.length === 0 && (
                <p className="available-message">
                    Ainda não existem músicas com áudio disponível.
                </p>
            )}

            {!carregando && !erro && musicas.length > 0 && (
                <div className="available-list">
                    {musicas.map((musica) => (
                        <div
                            className="available-row"
                            key={musica.idMusica}
                        >
                            <img
                                className="available-cover"
                                src={musica.urlImagem || "/placeholder-music.png"}
                                alt={musica.nome}
                            />

                            <div className="available-info">
                                <span className="available-name">
                                    {musica.nome}
                                </span>

                                <span className="available-artist">
                                    {obterArtistas(musica)}
                                </span>
                            </div>

                            <span className="available-duration">
                                {formatarDuracao(musica.duracaoMs)}
                            </span>

                            <button
                                type="button"
                                className="available-play"
                                title="Reproduzir música"
                                onClick={() => selecionarMusica(musica)}
                            >
                                ▶
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}

export default Playlist;
