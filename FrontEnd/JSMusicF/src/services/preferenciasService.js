
const API_URL = "http://localhost:5215/api";

// BUSCAR OS 300 GÊNEROS DISPONÍVEIS
export async function buscarGeneros() {
    const resposta = await fetch(`${API_URL}/Genero`);

    if (!resposta.ok) {
        throw new Error("Não foi possível carregar os gêneros.");
    }

    return await resposta.json();
}

// BUSCAR PREFERÊNCIAS DO USUÁRIO LOGADO
export async function buscarPreferencias() {
    const resposta = await fetch(`${API_URL}/Usuario/preferencias`, {
        method: "GET",
        credentials: "include"
    });

    if (!resposta.ok) {
        throw new Error("Não foi possível buscar suas preferências.");
    }

    return await resposta.json();
}

// SALVAR PREFERÊNCIAS DO USUÁRIO
export async function salvarPreferencias(generos) {
    const resposta = await fetch(`${API_URL}/Usuario/preferencias`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(generos)
    });

    if (!resposta.ok) {
        const erro = await resposta.text();
        throw new Error(erro || "Não foi possível salvar as preferências.");
    }

    return await resposta.json();
}
