
import { useEffect, useState } from "react";
import api from "../../../services/api";
import { usePlayer } from "../../../contexts/PlayerContext";
import "./Featured.css";

function Featured() {
    const [musica, setMusica] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const {
    selecionarMusica,
    definirFilaMusicas
} = usePlayer();

    useEffect(() => {
        async function carregarMusica() {
            try {
                const resposta = await api.get("/Musica");
                const musicas = resposta.data;
                definirFilaMusicas(musicas);
                if (musicas.length > 0) {
                    setMusica(musicas[0]);
                }
            } catch (erro) {
                console.error("Erro ao carregar música:", erro);
            } finally {
                setCarregando(false);
            }
        }

        carregarMusica();
    }, []);

    function reproduzir() {
        if (!musica) return;

        if (!musica.urlAudio) {
            alert("O áudio desta música ainda não está disponível.");
            return;
        }

        selecionarMusica(musica);
    }

    return (
        <section className="featured-container">

            <div className="featured-main">

                <div className="featured-info">
                    <span className="featured-label">Em destaque</span>

                    <h2>
                        {carregando
                            ? "Carregando..."
                            : musica?.nome || "Nenhuma música cadastrada"}
                    </h2>

                    <p>
                        {musica?.artistas?.join(", ") || "JSMusic"}
                    </p>

                    <div className="featured-actions">
                        <button
                            className="featured-play"
                            onClick={reproduzir}
                            disabled={!musica}
                        >
                            ▶ Play Now
                        </button>

                        <button className="featured-favorite">
                            ♡
                        </button>
                    </div>
                </div>

                <div className="featured-cover">
                    {musica?.urlImagem ? (
                        <img
                            src={musica.urlImagem}
                            alt={musica.nome}
                            className="featured-image"
                        />
                    ) : (
                        <div className="cover-placeholder">♫</div>
                    )}
                </div>

            </div>

            <div className="featured-playlist">

                <div className="playlist-info">
                    <span>JSMusic</span>
                    <h2>Playlist of the day</h2>
                    <p>Descubra suas músicas favoritas</p>
                </div>

                <div className="playlist-cover">
                    <div className="cover-placeholder">♫</div>
                </div>

            </div>

        </section>
    );
}

export default Featured;
