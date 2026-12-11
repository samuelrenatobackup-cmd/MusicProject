
import { usePlayer } from "../../../contexts/PlayerContext";
import "./MusicPlayer.css";

function formatarTempo(tempo) {
    if (!Number.isFinite(tempo)) return "0:00";

    const minutos = Math.floor(tempo / 60);
    const segundos = Math.floor(tempo % 60);

    return `${minutos}:${String(segundos).padStart(2, "0")}`;
}

function Icone({ nome }) {
    const propriedades = {
        width: 20,
        height: 20,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true
    };

    switch (nome) {
        case "anterior":
            return (
                <svg {...propriedades}>
                    <path d="M19 20 9 12l10-8v16Z" />
                    <path d="M5 19V5" />
                </svg>
            );

        case "play":
            return (
                <svg {...propriedades} fill="currentColor" stroke="none">
                    <path d="M7 4.8a1 1 0 0 1 1.5-.86l11 7.2a1 1 0 0 1 0 1.72l-11 7.2A1 1 0 0 1 7 19.2V4.8Z" />
                </svg>
            );

        case "pause":
            return (
                <svg {...propriedades} fill="currentColor" stroke="none">
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
            );

        case "proxima":
            return (
                <svg {...propriedades}>
                    <path d="m5 4 10 8-10 8V4Z" />
                    <path d="M19 5v14" />
                </svg>
            );

        case "voltar10":
            return (
                <svg {...propriedades}>
                    <path d="M3 11a9 9 0 1 1 2.2 6" />
                    <path d="M3 4v7h7" />
                    <text x="12" y="14" textAnchor="middle" fontSize="7" fontWeight="700" fill="currentColor" stroke="none">
                        10
                    </text>
                </svg>
            );

        case "avancar10":
            return (
                <svg {...propriedades}>
                    <path d="M21 11a9 9 0 1 0-2.2 6" />
                    <path d="M21 4v7h-7" />
                    <text x="12" y="14" textAnchor="middle" fontSize="7" fontWeight="700" fill="currentColor" stroke="none">
                        10
                    </text>
                </svg>
            );

        case "volume":
            return (
                <svg {...propriedades}>
                    <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                    <path d="M18.5 5.5a9 9 0 0 1 0 13" />
                </svg>
            );

        default:
            return null;
    }
}

function MusicPlayer() {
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

    const pularTempo = (segundos) => {
        if (!duracao) return;

        const novoTempo = Math.max(
            0,
            Math.min(duracao, tempoAtual + segundos)
        );

        alterarProgresso(novoTempo);
    };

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
                        <small className="player-audio-error">
                            Áudio indisponível
                        </small>
                    )}
                </div>

            </div>

            <div className="player-controls">

                <div className="player-buttons">

                    <button
                        className="player-skip-button"
                        onClick={() => pularTempo(-10)}
                        disabled={!duracao}
                        title="Voltar 10 segundos"
                        aria-label="Voltar 10 segundos"
                    >
                        <Icone nome="voltar10" />
                    </button>

                    <button
                        onClick={musicaAnterior}
                        disabled={!musicaAtual}
                        title="Música anterior"
                        aria-label="Música anterior"
                    >
                        <Icone nome="anterior" />
                    </button>

                    <button
                        className="play-button"
                        onClick={alternarPlay}
                        disabled={!musicaAtual?.urlAudio}
                        title={playing ? "Pausar" : "Reproduzir"}
                        aria-label={playing ? "Pausar" : "Reproduzir"}
                    >
                        <Icone nome={playing ? "pause" : "play"} />
                    </button>

                    <button
                        onClick={proximaMusica}
                        disabled={!musicaAtual}
                        title="Próxima música"
                        aria-label="Próxima música"
                    >
                        <Icone nome="proxima" />
                    </button>

                    <button
                        className="player-skip-button"
                        onClick={() => pularTempo(10)}
                        disabled={!duracao}
                        title="Avançar 10 segundos"
                        aria-label="Avançar 10 segundos"
                    >
                        <Icone nome="avancar10" />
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
                        aria-label="Progresso da música"
                    />

                    <span>{formatarTempo(duracao)}</span>

                </div>

            </div>

            <div className="player-volume">

                <span className="player-volume-icon">
                    <Icone nome="volume" />
                </span>

                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    aria-label="Volume"
                />

            </div>

        </footer>
    );
}

export default MusicPlayer;
