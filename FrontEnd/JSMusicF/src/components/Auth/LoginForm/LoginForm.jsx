
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import "./LoginForm.css";
import SocialLogin from "../SocialLogin/SocialLogin";
import { loginUsuario } from "../../../services/authService";
import { useAuth } from "../../../contexts/AuthContext";

function LoginForm() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [lembrar, setLembrar] = useState(false);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();

        setErro("");
        setCarregando(true);

        try {
            // Realiza o login pela API
            const dados = await loginUsuario(email, senha);

            // Atualiza o contexto e salva os dados do usuário
            login(dados.usuario, lembrar);

            // Redireciona para a Home
            navigate("/Home");

        } catch (error) {
            setErro(error.message || "Erro ao realizar login.");
        } finally {
            setCarregando(false);
        }
    };

    return (
        <div className="login-form-card">

            <div className="login-form-icon">
                ♫
            </div>

            <div className="login-form-title">
                <h1>
                    Olá de <span>novo</span>
                </h1>

                <p>Entre na sua conta e continue ouvindo.</p>
            </div>

            <form onSubmit={handleLogin}>

                {/* E-mail */}
                <div className="login-field">
                    <label htmlFor="email">E-mail</label>

                    <div className="login-input-wrapper">
                        <span>✉</span>

                        <input
                            type="email"
                            id="email"
                            placeholder="Digite seu e-mail"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>
                </div>

                {/* Senha */}
                <div className="login-field">
                    <label htmlFor="senha">Senha</label>

                    <div className="login-input-wrapper">
                        <span>♙</span>

                        <input
                            type={mostrarSenha ? "text" : "password"}
                            id="senha"
                            placeholder="Digite sua senha"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                            autoComplete="current-password"
                            required
                        />

                        <button
                            type="button"
                            className="login-show-password"
                            onClick={() => setMostrarSenha(!mostrarSenha)}
                        >
                            {mostrarSenha ? "Ocultar" : "Mostrar"}
                        </button>
                    </div>
                </div>

                {/* Opções */}
                <div className="login-options">

                    <label>
                        <input
                            type="checkbox"
                            checked={lembrar}
                            onChange={(e) => setLembrar(e.target.checked)}
                        />

                        Lembrar de mim
                    </label>

                    <a
                        href="#"
                        onClick={(e) => e.preventDefault()}
                    >
                        Esqueceu sua senha?
                    </a>

                </div>

                {/* Mensagem de erro */}
                {erro && (
                    <p className="login-error">
                        {erro}
                    </p>
                )}

                {/* Botão */}
                <button
                    type="submit"
                    className="login-button"
                    disabled={carregando}
                >
                    {carregando ? "Entrando..." : "Entrar"}
                    <span>›</span>
                </button>

            </form>

            <SocialLogin />

        </div>
    );
}

export default LoginForm;
