
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import "./LoginForm.css";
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
            const dados = await loginUsuario(email, senha);

            login(dados.usuario, lembrar);

            navigate("/Home");
        } catch (error) {
            setErro(error.message || "Erro ao realizar login.");
        } finally {
            setCarregando(false);
        }
    };

    return (
        <div className="login-form-card">

            <div className="login-form-brand">
                <span>♫</span>
            </div>

            <div className="login-form-title">
                <span className="login-eyebrow">BEM-VINDO AO JSMUSIC</span>

                <h1>
                    Olá de <span>novo.</span>
                </h1>

                <p>
                    Entre na sua conta e continue curtindo suas músicas favoritas.
                </p>
            </div>

            <form onSubmit={handleLogin}>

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

                <div className="login-options">
                    <label>
                        <input
                            type="checkbox"
                            checked={lembrar}
                            onChange={(e) => setLembrar(e.target.checked)}
                        />
                        Lembrar de mim
                    </label>

                    <button
                        type="button"
                        className="login-forgot-password"
                        onClick={() => setErro("A recuperação de senha ainda não está disponível.")}
                    >
                        Esqueceu sua senha?
                    </button>
                </div>

                {erro && (
                    <p className="login-error">
                        {erro}
                    </p>
                )}

                <button
                    type="submit"
                    className="login-button"
                    disabled={carregando}
                >
                    {carregando ? "Entrando..." : "Entrar na plataforma"}
                    {!carregando && <span>→</span>}
                </button>

            </form>

            <div className="login-form-bottom">
                <span>Não tem uma conta?</span>
                <button
                    type="button"
                    onClick={() => navigate("/Cadastro")}
                >
                    Criar conta
                </button>
            </div>

        </div>
    );
}

export default LoginForm;
