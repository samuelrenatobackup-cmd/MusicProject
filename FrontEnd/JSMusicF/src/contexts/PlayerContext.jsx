
import {
    createContext,
    useContext,
    useRef,
    useState,
    useEffect
} from "react";

const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
    const audioRef = useRef(null);

    const [musicaAtual, setMusicaAtual] = useState(null);
    const [filaMusicas, setFilaMusicas] = useState([]);
    const [playing, setPlaying] = useState(false);
    const [volume, setVolume] = useState(0.75);
    const [tempoAtual, setTempoAtual] = useState(0);
    const [duracao, setDuracao] = useState(0);
    const [erroAudio, setErroAudio] = useState(false);

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume;
        }
    }, [volume]);

    function definirFilaMusicas(musicas) {
        setFilaMusicas(Array.isArray(musicas) ? musicas : []);
    }

    function selecionarMusica(musica) {
        setMusicaAtual(musica);
        setTempoAtual(0);
        setDuracao(0);

        if (!musica?.urlAudio) {
            setPlaying(false);
            setErroAudio(true);
            return;
        }

        setErroAudio(false);
        setPlaying(true);
    }

    function alternarPlay() {
        if (!musicaAtual?.urlAudio) {
            setErroAudio(true);
            return;
        }

        setErroAudio(false);
        setPlaying(valor => !valor);
    }

    function navegarFila(direcao) {
        if (!musicaAtual || filaMusicas.length === 0) return;

        const indiceAtual = filaMusicas.findIndex(
            musica => musica.idMusica === musicaAtual.idMusica
        );

        if (indiceAtual === -1) return;

        for (let tentativa = 1; tentativa <= filaMusicas.length; tentativa++) {
            const indice =
                (indiceAtual + direcao * tentativa + filaMusicas.length) %
                filaMusicas.length;

            const musica = filaMusicas[indice];

            if (musica.urlAudio) {
                selecionarMusica(musica);
                return;
            }
        }

        setErroAudio(true);
        setPlaying(false);
    }

    function musicaAnterior() {
        navegarFila(-1);
    }

    function proximaMusica() {
        navegarFila(1);
    }

    function atualizarTempo() {
        if (audioRef.current) {
            setTempoAtual(audioRef.current.currentTime);
        }
    }

    function carregarDuracao() {
        if (audioRef.current) {
            setDuracao(audioRef.current.duration || 0);
        }
    }

    function alterarProgresso(valor) {
        if (audioRef.current) {
            audioRef.current.currentTime = Number(valor);
            setTempoAtual(Number(valor));
        }
    }

    useEffect(() => {
        const audio = audioRef.current;

        if (!audio) return;

        if (playing && musicaAtual?.urlAudio) {
            audio.play().catch(() => {
                setPlaying(false);
                setErroAudio(true);
            });
        } else {
            audio.pause();
        }
    }, [playing, musicaAtual]);

    return (
        <PlayerContext.Provider value={{
            musicaAtual,
            filaMusicas,
            playing,
            volume,
            tempoAtual,
            duracao,
            erroAudio,
            audioRef,
            definirFilaMusicas,
            selecionarMusica,
            alternarPlay,
            musicaAnterior,
            proximaMusica,
            setVolume,
            atualizarTempo,
            carregarDuracao,
            alterarProgresso
        }}>
            {children}

            <audio
                ref={audioRef}
                src={musicaAtual?.urlAudio || undefined}
                onTimeUpdate={atualizarTempo}
                onLoadedMetadata={carregarDuracao}
                onEnded={proximaMusica}
                onError={() => {
                    setPlaying(false);
                    setErroAudio(true);
                }}
            />
        </PlayerContext.Provider>
    );
}

export function usePlayer() {
    const context = useContext(PlayerContext);

    if (!context) {
        throw new Error(
            "usePlayer deve ser utilizado dentro de PlayerProvider."
        );
    }

    return context;
}
