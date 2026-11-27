
import { useState } from "react";
import "./LoginForm.css";
import SocialLogin from "../SocialLogin/SocialLogin";
function LoginForm() {
    const [mostrarSenha, setMostrarSenha] = useState(false);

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

            <form onSubmit={(e) => e.preventDefault()}>

                <div className="login-field">
                    <label htmlFor="email">E-mail</label>

                    <div className="login-input-wrapper">
                        <span>✉</span>

                        <input
                            type="email"
                            id="email"
                            placeholder="Digite seu e-mail"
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
                        <input type="checkbox" />
                        Lembrar de mim
                    </label>

                    <a href="#" onClick={(e) => e.preventDefault()}>
                        Esqueceu sua senha?
                    </a>

                </div>

                <button type="submit" className="login-button">
                    Entrar <span>›</span>
                </button>

            </form>
<SocialLogin />
        </div>
    );
}

export default LoginForm;
