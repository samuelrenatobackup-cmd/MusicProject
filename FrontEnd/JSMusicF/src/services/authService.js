 const API_URL = "http://127.0.0.1:5215/api/Usuario";;

export async function loginUsuario(email, senha) {
    const resposta = await fetch(`${API_URL}/Login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
            email,
            senha
        })
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(
            dados.mensagem || "Email ou senha incorretos."
        );
    }

    return dados;
}
