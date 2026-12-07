
using System.ComponentModel.DataAnnotations;

namespace JSMusic.DTOs
{
    public class MusicaSpotifyDTO
    {
        [Required]
        public string SpotifyId { get; set; } = string.Empty;

        [Required]
        public string Nome { get; set; } = string.Empty;
    }

    public class MusicaRespostaDTO
    {
        public int IdMusica { get; set; }

        public string SpotifyId { get; set; } = string.Empty;

        public string Nome { get; set; } = string.Empty;
    }
}
