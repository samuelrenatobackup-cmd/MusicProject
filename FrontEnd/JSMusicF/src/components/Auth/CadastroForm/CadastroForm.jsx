
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

import "./CadastroForm.css";

function CadastroForm() {
    const navigate = useNavigate();

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    async function handleCadastro(e) {
        e.preventDefault();

        setErro("");
        setSucesso("");

        if (senha.length < 8) {
            setErro("A senha deve possuir pelo menos 8 caracteres.");
            return;
        }

        try {
            setLoading(true);

            const resposta = await fetch(
                "http://127.0.0.1:5215/api/Usuario",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        nome,
                        email,
                        senha
                    })
                }
            );

            const texto = await resposta.text();

            if (!resposta.ok) {
                let mensagem = texto;

                try {
                    const dados = JSON.parse(texto);
                    mensagem =
                        dados.mensagem ||
                        dados.title ||
                        texto;
                } catch {
                    // Mantém a mensagem original da API.
                }

                throw new Error(
                    mensagem || "Não foi possível realizar o cadastro."
                );
            }

            setSucesso("Conta criada com sucesso!");

            setTimeout(() => {
                navigate("/");
            }, 1200);

        } catch (error) {
            setErro(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="cadastro-form-card">

            <div className="cadastro-form-icon">
                ♫
            </div>

            <div className="cadastro-form-title">
                <h1>Crie sua conta</h1>

                <p>
                    Entre no universo da música com a JSMusic.
                </p>
            </div>

            <form onSubmit={handleCadastro}>

                <div className="cadastro-field">
                    <label htmlFor="cadastro-nome">Nome</label>

                    <div className="cadastro-input-wrapper">
                        <span>♙</span>

                        <input
                            id="cadastro-nome"
                            type="text"
                            placeholder="Digite seu nome"
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            autoComplete="name"
                            required
                        />
                    </div>
                </div>

                <div className="cadastro-field">
                    <label htmlFor="cadastro-email">E-mail</label>

                    <div className="cadastro-input-wrapper">
                        <span>✉</span>

                        <input
                            id="cadastro-email"
                            type="email"
                            placeholder="Digite seu e-mail"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>
                </div>

                <div className="cadastro-field">
                    <label htmlFor="cadastro-senha">Senha</label>

                    <div className="cadastro-input-wrapper">
                        <span>♙</span>

                        <input
                            id="cadastro-senha"
                            type={showPassword ? "text" : "password"}
                            placeholder="Crie sua senha"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                            minLength={8}
                            autoComplete="new-password"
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

                {erro && (
                    <p className="cadastro-error">
                        {erro}
                    </p>
                )}

                {sucesso && (
                    <p className="cadastro-success">
                        {sucesso}
                    </p>
                )}

                <button
                    type="submit"
                    className="cadastro-button"
                    disabled={loading}
                >
                    {loading ? "Criando conta..." : "Criar conta"}
                    <span>›</span>
                </button>

            </form>

            <div className="cadastro-back-login">
                Já possui uma conta?

                <Link to="/">
                    Fazer login
                </Link>
            </div>

        </div>
    );
}

export default CadastroForm;
