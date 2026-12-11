
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace JSMusic.DTOs
{
    // CADASTRO DE USUARIO
    public class UsuarioCadastroDTO
    {
        [Required]
        public string Nome { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MinLength(8)]
        public string Senha { get; set; } = string.Empty;

        public string TipoUsuario { get; set; } = "Usuario";
    }

    // ATUALIZACAO DE USUARIO (ADMINISTRACAO)
    public class UsuarioAtualizarDTO
    {
        [Required]
        public string Nome { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;
    }

    // ATUALIZACAO DO PERFIL DO PROPRIO USUARIO
    public class UsuarioPerfilDTO
    {
        [Required]
        public string Nome { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [MinLength(8)]
        public string? NovaSenha { get; set; }

        public string? ConfirmarSenha { get; set; }

        public IFormFile? Foto { get; set; }
    }

    // RESPOSTA DOS DADOS DO USUARIO
    public class UsuarioRespostaDTO
    {
        public int IdUsuario { get; set; }

        public string Nome { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string TipoUsuario { get; set; } = string.Empty;

        public bool Ativo { get; set; }

        public string? UrlImagem { get; set; }
    }

    // ALTERACAO DE STATUS
    public class UsuarioStatusDTO
    {
        public bool Ativo { get; set; }
    }
}
