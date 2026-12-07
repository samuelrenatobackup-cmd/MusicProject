
import { useEffect, useState } from "react";
import {
    buscarGeneros,
    buscarPreferencias,
    salvarPreferencias
} from "../../../services/preferenciasService";

import "./PreferenciasGenero.css";

function PreferenciasGenero() {
    const [visivel, setVisivel] = useState(false);
    const [generos, setGeneros] = useState([]);
    const [selecionados, setSelecionados] = useState([]);
    const [pesquisa, setPesquisa] = useState("");
    const [limite, setLimite] = useState(50);

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");

    useEffect(() => {
        async function carregarDados() {
            try {
                const [listaGeneros, preferencias] = await Promise.all([
                    buscarGeneros(),
                    buscarPreferencias()
                ]);

                setGeneros(listaGeneros);

                if (preferencias.preferenciasConfiguradas) {
                    setVisivel(false);
                    return;
                }

                setSelecionados(preferencias.generos || []);
                setVisivel(true);

            } catch (error) {
                console.error("Erro ao carregar preferências:", error);
                setErro("Não foi possível carregar os gêneros.");
                setVisivel(true);

            } finally {
                setCarregando(false);
            }
        }

        carregarDados();
    }, []);

    const generosFiltrados = generos.filter(genero =>
        genero.nome
            .toLowerCase()
            .includes(pesquisa.toLowerCase().trim())
    );

    const generosExibidos = generosFiltrados.slice(0, limite);

    function alternarGenero(nome) {
        setSelecionados(prev => {
            if (prev.includes(nome)) {
                return prev.filter(g => g !== nome);
            }

            return [...prev, nome];
        });
    }

    async function salvar() {
        if (selecionados.length === 0) {
            setErro("Selecione pelo menos um gênero ou escolha Agora não.");
            return;
        }

        try {
            setSalvando(true);
            setErro("");

            await salvarPreferencias(selecionados);

            setVisivel(false);

        } catch (error) {
            setErro(error.message || "Erro ao salvar preferências.");

        } finally {
            setSalvando(false);
        }
    }

    async function pular() {
        try {
            setSalvando(true);
            setErro("");

            // Registra que o usuário decidiu não escolher gêneros
            await salvarPreferencias([]);

            setVisivel(false);

        } catch (error) {
            setErro(error.message || "Não foi possível continuar.");

        } finally {
            setSalvando(false);
        }
    }

    if (carregando || !visivel) {
        return null;
    }

    return (
        <div className="preferencias-overlay">
            <div className="preferencias-modal">

                <button
                    className="preferencias-fechar"
                    onClick={pular}
                    disabled={salvando}
                    aria-label="Fechar"
                >
                    ×
                </button>

                <span className="preferencias-subtitulo">
                    JSMUSIC · PERSONALIZAÇÃO
                </span>

                <h1>Pick your genre.</h1>

                <p className="preferencias-descricao">
                    Descubra músicas que combinam com seu gosto.
                    Escolha seus estilos favoritos.
                </p>

                <div className="preferencias-pesquisa">
                    <span>⌕</span>

                    <input
                        type="text"
                        placeholder="Pesquise um gênero..."
                        value={pesquisa}
                        onChange={(e) => {
                            setPesquisa(e.target.value);
                            setLimite(50);
                        }}
                    />

                    {pesquisa && (
                        <button onClick={() => setPesquisa("")}>
                            ×
                        </button>
                    )}
                </div>

                <div className="preferencias-contador">
                    <span>Gêneros musicais</span>
                    <span>{selecionados.length} selecionados</span>
                </div>

                <div className="preferencias-lista">
                    {generosExibidos.map(genero => {
                        const selecionado = selecionados.includes(genero.nome);

                        return (
                            <button
                                key={genero.id}
                                className={`preferencias-genero ${
                                    selecionado ? "selecionado" : ""
                                }`}
                                onClick={() => alternarGenero(genero.nome)}
                            >
                                {genero.nome}

                                {selecionado && (
                                    <span className="genero-check">✓</span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {generosExibidos.length === 0 && (
                    <p className="preferencias-vazio">
                        Nenhum gênero encontrado.
                    </p>
                )}

                {generosExibidos.length < generosFiltrados.length && (
                    <button
                        className="preferencias-mostrar-mais"
                        onClick={() => setLimite(prev => prev + 50)}
                    >
                        Mostrar mais gêneros ↓
                    </button>
                )}

                {erro && (
                    <p className="preferencias-erro">{erro}</p>
                )}

                <button
                    className="preferencias-salvar"
                    onClick={salvar}
                    disabled={salvando}
                >
                    {salvando ? "Salvando..." : "Salvar preferências"}
                </button>

                <button
                    className="preferencias-pular"
                    onClick={pular}
                    disabled={salvando}
                >
                    Agora não, continuar para o JSMusic
                </button>

            </div>
        </div>
    );
}

export default PreferenciasGenero;
