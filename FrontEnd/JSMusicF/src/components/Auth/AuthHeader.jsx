
import { Link } from "react-router-dom";
import "./AuthHeader.css";

function AuthHeader({ mode = "login" }) {
    const isRegister = mode === "register";

    return (
        <header className="auth-header">

            <Link to="/Login" className="auth-logo">
                <span className="auth-logo-icon">♫</span>
                <span>JS<span>Music</span></span>
            </Link>

            <div className="auth-register">

                <span>
                    {isRegister
                        ? "Já tem uma conta?"
                        : "Ainda não tem uma conta?"
                    }
                </span>

                <Link to={isRegister ? "/Login" : "/Cadastro"}>
                    {isRegister ? "Entrar" : "Criar conta"}
                    <span> ›</span>
                </Link>

            </div>

        </header>
    );
}

export default AuthHeader;
