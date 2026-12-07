
using System.ComponentModel.DataAnnotations;

namespace JSMusic.DTOs
{
    // DTO para cadastrar ou atualizar vários gêneros
    public class PreferenciaGeneroDTO
    {
        [Required]
        [MinLength(1, ErrorMessage = "Selecione pelo menos um gênero.")]
        public List<string> Generos { get; set; } = new();
    }

    // DTO para retornar as preferências do usuário
    public class PreferenciaGeneroRespostaDTO
    {
        public int IdUsuario { get; set; }

        public List<string> Generos { get; set; } = new();

        public bool PreferenciasConfiguradas { get; set; }
    }
}
