
import { Link } from "react-router-dom";
import { useState } from "react";

import SocialLogin from "../SocialLogin/SocialLogin";

import "./CadastroForm.css";

function CadastroForm() {

    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="cadastro-form-card">

            <div className="cadastro-form-icon">
                ♫
            </div>

            <div className="cadastro-form-title">
                <h1>
                    Crie sua conta
                </h1>

                <p>
                    Entre no universo da música com a JSMusic.
                </p>
            </div>

            <form>

                <div className="cadastro-field">

                    <label>E-mail</label>

                    <div className="cadastro-input-wrapper">
                        <span>✉</span>

                        <input
                            type="email"
                            placeholder="Digite seu e-mail"
                            required
                        />
                    </div>

                </div>

                <div className="cadastro-field">

                    <label>Senha</label>

                    <div className="cadastro-input-wrapper">
                        <span>♙</span>

                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Crie sua senha"
                            required
                        />

                        <button
                            type="button"
                            className="cadastro-show-password"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? "Ocultar" : "Mostrar"}
                        </button>

                    </div>

                </div>

                <button type="submit" className="cadastro-button">
                    Criar conta
                    <span>›</span>
                </button>

            </form>

            <SocialLogin />

            <div className="cadastro-back-login">
                Já possui uma conta?

                <Link to="/Login">
                    Fazer login
                </Link>
            </div>

        </div>
    );
}

export default CadastroForm;
