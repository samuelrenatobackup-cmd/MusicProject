
import api from "./api";

export async function atualizarPerfil(dados) {
    const formData = new FormData();

    formData.append("Nome", dados.nome);
    formData.append("Email", dados.email);

    if (dados.novaSenha) {
        formData.append("NovaSenha", dados.novaSenha);
        formData.append("ConfirmarSenha", dados.confirmarSenha);
    }

    if (dados.foto) {
        formData.append("Foto", dados.foto);
    }

    const resposta = await api.put("/Usuario/perfil", formData);

    return resposta.data;
}
