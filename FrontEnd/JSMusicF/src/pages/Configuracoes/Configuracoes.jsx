
import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../services/api";

import Sidebar from "../../components/Home/SideBar/SideBar";
import SearchBar from "../../components/Home/SearchBar/SearchBar";
import MusicPlayer from "../../components/Home/MusicPlayer/MusicPlayer";

import "./Configuracoes.css";

function Configuracoes() {
    const { usuario, setUsuario, atualizarUsuario } = useAuth();

    const nomeUsuario =
        usuario?.nome || usuario?.Nome || usuario?.name || "";

    const emailUsuario =
        usuario?.email || usuario?.Email || "";

    const fotoUsuario =
        usuario?.urlImagem || usuario?.UrlImagem || usuario?.fotoPerfil || "";

    const tipoUsuario =
        usuario?.tipoUsuario || usuario?.TipoUsuario || "Usuario";

    const [nome, setNome] = useState(nomeUsuario);
    const [email, setEmail] = useState(emailUsuario);
    const [novaSenha, setNovaSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");

    const [foto, setFoto] = useState(null);
    const [previewFoto, setPreviewFoto] = useState(fotoUsuario);

    const [carregando, setCarregando] = useState(false);
    const [mensagem, setMensagem] = useState("");
    const [tipoMensagem, setTipoMensagem] = useState("");

    useEffect(() => {
        setNome(nomeUsuario);
        setEmail(emailUsuario);
        setPreviewFoto(fotoUsuario);
    }, [nomeUsuario, emailUsuario, fotoUsuario]);

    useEffect(() => {
        if (!foto) return;

        const url = URL.createObjectURL(foto);
        setPreviewFoto(url);

        return () => URL.revokeObjectURL(url);
    }, [foto]);

    function selecionarFoto(event) {
        const arquivo = event.target.files?.[0];

        if (!arquivo) return;

        const formatosPermitidos = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!formatosPermitidos.includes(arquivo.type)) {
            setMensagem("Selecione uma imagem JPG, PNG ou WEBP.");
            setTipoMensagem("erro");
            event.target.value = "";
            return;
        }

        if (arquivo.size > 5 * 1024 * 1024) {
            setMensagem("A imagem deve ter no máximo 5 MB.");
            setTipoMensagem("erro");
            event.target.value = "";
            return;
        }

        setFoto(arquivo);
        setMensagem("");
        setTipoMensagem("");
    }

    async function salvarAlteracoes(event) {
        event.preventDefault();

        setMensagem("");
        setTipoMensagem("");

        if (!nome.trim() || !email.trim()) {
            setMensagem("Preencha seu nome e e-mail.");
            setTipoMensagem("erro");
            return;
        }

        if (novaSenha || confirmarSenha) {
            if (novaSenha.length < 8) {
                setMensagem("A nova senha deve ter pelo menos 8 caracteres.");
                setTipoMensagem("erro");
                return;
            }

            if (novaSenha !== confirmarSenha) {
                setMensagem("As senhas não coincidem.");
                setTipoMensagem("erro");
                return;
            }
        }

        const formData = new FormData();

        formData.append("Nome", nome.trim());
        formData.append("Email", email.trim());

        if (novaSenha) {
            formData.append("NovaSenha", novaSenha);
            formData.append("ConfirmarSenha", confirmarSenha);
        }

        if (foto) {
            formData.append("Foto", foto);
        }

        try {
            setCarregando(true);

            const resposta = await api.put(
                "/Usuario/perfil",
                formData
            );

            const usuarioAtualizado =
                resposta.data?.usuario || {
                    ...usuario,
                    nome: nome.trim(),
                    email: email.trim(),
                    urlImagem: previewFoto
                };

            if (atualizarUsuario) {
                atualizarUsuario(usuarioAtualizado);
            } else if (setUsuario) {
                setUsuario(usuarioAtualizado);

                const usuarioSalvo = JSON.stringify(usuarioAtualizado);

                if (localStorage.getItem("usuario") !== null) {
                    localStorage.setItem("usuario", usuarioSalvo);
                } else if (sessionStorage.getItem("usuario") !== null) {
                    sessionStorage.setItem("usuario", usuarioSalvo);
                }
            }

            setNome(
                usuarioAtualizado.nome ||
                usuarioAtualizado.Nome ||
                nome.trim()
            );

            setEmail(
                usuarioAtualizado.email ||
                usuarioAtualizado.Email ||
                email.trim()
            );

            const novaFoto =
                usuarioAtualizado.urlImagem ||
                usuarioAtualizado.UrlImagem ||
                previewFoto;

            setPreviewFoto(novaFoto);
            setFoto(null);
            setNovaSenha("");
            setConfirmarSenha("");

            setMensagem(
                resposta.data?.mensagem ||
                "Perfil atualizado com sucesso!"
            );
            setTipoMensagem("sucesso");

        } catch (erro) {
            console.error("Erro ao atualizar perfil:", erro);

            setMensagem(
                erro.response?.data?.mensagem ||
                erro.response?.data?.title ||
                "Não foi possível atualizar seu perfil."
            );

            setTipoMensagem("erro");
        } finally {
            setCarregando(false);
        }
    }

    const iniciais = nome
        .trim()
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((parte) => parte[0]?.toUpperCase())
        .join("");

    return (
        <div className="configuracoes-container">
            <Sidebar />

            <main className="configuracoes-main">
                <SearchBar />

                <div className="configuracoes-content">
                    <div className="configuracoes-heading">
                        <div>
                            <span className="configuracoes-subtitle">
                                SUA CONTA
                            </span>

                            <h1>Configurações</h1>

                            <p>
                                Gerencie suas informações pessoais e
                                mantenha seu perfil atualizado.
                            </p>
                        </div>
                    </div>

                    <form
                        className="configuracoes-form"
                        onSubmit={salvarAlteracoes}
                    >
                        <section className="config-card perfil-card">
                            <div className="config-card-heading">
                                <div>
                                    <h2>Perfil</h2>
                                    <p>
                                        Essas informações identificam sua
                                        conta no JSMusic.
                                    </p>
                                </div>
                            </div>

                            <div className="perfil-foto-area">
                                <div className="perfil-avatar">
                                    {previewFoto ? (
                                        <img
                                            src={previewFoto}
                                            alt="Foto de perfil"
                                        />
                                    ) : (
                                        <span>{iniciais || "U"}</span>
                                    )}
                                </div>

                                <div className="perfil-foto-info">
                                    <strong>Foto de perfil</strong>

                                    <p>
                                        Escolha uma imagem para personalizar
                                        sua conta.
                                    </p>

                                    <label
                                        htmlFor="foto-perfil"
                                        className="botao-foto"
                                    >
                                        Alterar foto
                                    </label>

                                    <input
                                        id="foto-perfil"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={selecionarFoto}
                                        hidden
                                    />

                                    <small>JPG, PNG ou WEBP · Máximo 5 MB</small>
                                </div>
                            </div>

                            <div className="perfil-tipo">
                                <span>Tipo de conta</span>

                                <strong>
                                    {tipoUsuario === "Admin"
                                        ? "Administrador"
                                        : tipoUsuario === "Artista"
                                            ? "Artista"
                                            : "Usuário"}
                                </strong>
                            </div>
                        </section>

                        <section className="config-card">
                            <div className="config-card-heading">
                                <div>
                                    <h2>Informações pessoais</h2>
                                    <p>
                                        Atualize seu nome e endereço de e-mail.
                                    </p>
                                </div>
                            </div>

                            <div className="config-input-grid">
                                <div className="config-input-group">
                                    <label htmlFor="config-nome">
                                        Nome completo
                                    </label>

                                    <input
                                        id="config-nome"
                                        type="text"
                                        placeholder="Digite seu nome"
                                        value={nome}
                                        onChange={(e) => setNome(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="config-input-group">
                                    <label htmlFor="config-email">
                                        E-mail
                                    </label>

                                    <input
                                        id="config-email"
                                        type="email"
                                        placeholder="Digite seu e-mail"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                        </section>

                        <section className="config-card">
                            <div className="config-card-heading">
                                <div>
                                    <h2>Alterar senha</h2>
                                    <p>
                                        Deixe os campos vazios caso não queira
                                        alterar sua senha.
                                    </p>
                                </div>
                            </div>

                            <div className="config-input-grid">
                                <div className="config-input-group">
                                    <label htmlFor="config-senha">
                                        Nova senha
                                    </label>

                                    <input
                                        id="config-senha"
                                        type="password"
                                        placeholder="Mínimo de 8 caracteres"
                                        value={novaSenha}
                                        onChange={(e) =>
                                            setNovaSenha(e.target.value)
                                        }
                                        minLength={8}
                                        autoComplete="new-password"
                                    />
                                </div>

                                <div className="config-input-group">
                                    <label htmlFor="config-confirmar-senha">
                                        Confirmar nova senha
                                    </label>

                                    <input
                                        id="config-confirmar-senha"
                                        type="password"
                                        placeholder="Digite a senha novamente"
                                        value={confirmarSenha}
                                        onChange={(e) =>
                                            setConfirmarSenha(e.target.value)
                                        }
                                        autoComplete="new-password"
                                    />
                                </div>
                            </div>
                        </section>

                        {mensagem && (
                            <div
                                className={`config-mensagem ${tipoMensagem}`}
                                role="status"
                            >
                                {mensagem}
                            </div>
                        )}

                        <div className="config-acoes">
                            <button
                                type="submit"
                                className="config-botao-salvar"
                                disabled={carregando}
                            >
                                {carregando
                                    ? "Salvando..."
                                    : "Salvar alterações"}
                            </button>
                        </div>
                    </form>
                </div>
            </main>

            <MusicPlayer />
        </div>
    );
}

export default Configuracoes;
