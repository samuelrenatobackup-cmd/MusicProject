export default api;
import api from "./api";

async function testarConexao() {
    try {
        const resposta = await api.get("/Usuario");

        console.log("Conexão funcionando!");
        console.log(resposta.data);

    } catch (erro) {
    console.log("Erro:", erro.message);
    console.log("Status:", erro.response?.status);
    console.log("Resposta da API:", erro.response?.data);

    }
}

testarConexao();