
import "./Login.css";

function Login() {
    return (
        <main className="login-container">
            <section className="login-card">

                <div className="logo">
                    JS
                </div>

                <h1>Entrar no JSMusic</h1>

                <p className="subtitle">
                    Acesse o catálogo musical com seu e-mail e senha
                </p>

                <form className="login-form">

                    <div className="input-group">
                        <label htmlFor="email">E-mail</label>
                        <input
                            type="email"
                            id="email"
                            placeholder="Digite seu e-mail"
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="senha">Senha</label>
                        <input
                            type="password"
                            id="senha"
                            placeholder="Digite sua senha"
                        />
                    </div>

                    <button type="button">
                        Entrar na Plataforma
                    </button>

                    <div className="error-message">
                        Exemplo Erro (RNF07): E-mail ou senha inválidos.
                    </div>

                </form>
            </section>
        </main>
    );
}

export default Login;
