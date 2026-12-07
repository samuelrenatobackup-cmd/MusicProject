
using System.ComponentModel.DataAnnotations;

namespace JSMusic.DTOs
{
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

    public class UsuarioAtualizarDTO
    {
        [Required]
        public string Nome { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;
    }

    public class UsuarioRespostaDTO
    {
        public int IdUsuario { get; set; }
        public string Nome { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string TipoUsuario { get; set; } = string.Empty;
        public bool Ativo { get; set; }
    }
    public class UsuarioStatusDTO
    {
        public bool Ativo { get; set; }
    }
}
