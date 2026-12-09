
import { useState } from "react";
import { usePlayer } from "../../../contexts/PlayerContext";
import "./MusicPlayer.css";

function formatarTempo(tempo) {
    if (!Number.isFinite(tempo)) return "0:00";

    const minutos = Math.floor(tempo / 60);
    const segundos = Math.floor(tempo % 60);

    return `${minutos}:${String(segundos).padStart(2, "0")}`;
}

function MusicPlayer() {
    const [liked, setLiked] = useState(false);

    const {
        musicaAtual,
        playing,
        volume,
        tempoAtual,
        duracao,
        erroAudio,
        alternarPlay,
        musicaAnterior,
        proximaMusica,
        setVolume,
        alterarProgresso
    } = usePlayer();

    const artistas = Array.isArray(musicaAtual?.artistas)
        ? musicaAtual.artistas.join(", ")
        : musicaAtual?.artistas || "Artista desconhecido";

    return (
        <footer className="music-player">

            <div className="player-song">

                <div className="player-cover">
                    {musicaAtual?.urlImagem ? (
                        <img
                            src={musicaAtual.urlImagem}
                            alt={musicaAtual.nome}
                            style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                borderRadius: "6px"
                            }}
                        />
                    ) : (
                        "♫"
                    )}
                </div>

                <div className="player-song-info">
                    <span>
                        {musicaAtual?.nome || "Nenhuma música selecionada"}
                    </span>

                    <small>
                        {musicaAtual ? artistas : "Escolha uma música"}
                    </small>

                    {erroAudio && musicaAtual && (
                        <small style={{ color: "#E83E91" }}>
                            Áudio indisponível
                        </small>
                    )}
                </div>

            </div>

            <div className="player-controls">

                <div className="player-buttons">

                    <button
                        onClick={musicaAnterior}
                        disabled={!musicaAtual}
                        title="Música anterior"
                    >
                        ◀|
                    </button>

                    <button
                        className="play-button"
                        onClick={alternarPlay}
                        disabled={!musicaAtual?.urlAudio}
                        title={playing ? "Pausar" : "Reproduzir"}
                    >
                        {playing ? "Ⅱ" : "▶"}
                    </button>

                    <button
                        onClick={proximaMusica}
                        disabled={!musicaAtual}
                        title="Próxima música"
                    >
                        |▶
                    </button>

                    <button
                        className={liked ? "liked" : ""}
                        onClick={() => setLiked(!liked)}
                        title="Favoritar"
                    >
                        {liked ? "♥" : "♡"}
                    </button>

                </div>

                <div className="player-progress">

                    <span>{formatarTempo(tempoAtual)}</span>

                    <input
                        type="range"
                        min="0"
                        max={duracao || 0}
                        step="0.1"
                        value={Math.min(tempoAtual, duracao || 0)}
                        onChange={(e) => alterarProgresso(e.target.value)}
                        disabled={!duracao}
                    />

                    <span>{formatarTempo(duracao)}</span>

                </div>

            </div>

            <div className="player-volume">

                <span>◖))</span>

                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                />

            </div>

        </footer>
    );
}

export default MusicPlayer;
