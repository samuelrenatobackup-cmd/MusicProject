
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace JSMusic.DTOs
{
    public class MusicaSpotifyDTO
    {
        [Required]
        public string SpotifyId { get; set; } = string.Empty;

        [Required]
        public string Nome { get; set; } = string.Empty;

        public List<string> Artistas { get; set; } = new();

        public string? Album { get; set; }

        public string? UrlImagem { get; set; }

        public string? SpotifyUrl { get; set; }

        public int DuracaoMs { get; set; }

        // Upload opcional
        public IFormFile? Audio { get; set; }
    }

    public class MusicaRespostaDTO
    {
        public int IdMusica { get; set; }

        public string SpotifyId { get; set; } = string.Empty;

        public string Nome { get; set; } = string.Empty;

        public List<string> Artistas { get; set; } = new();

        public string? Album { get; set; }

        public string? UrlImagem { get; set; }

        public string? SpotifyUrl { get; set; }

        public int DuracaoMs { get; set; }

        public string? UrlAudio { get; set; }
    }

    public class AtualizarAudioDTO
    {
        [Required]
        public IFormFile? Audio { get; set; }
    }
}
