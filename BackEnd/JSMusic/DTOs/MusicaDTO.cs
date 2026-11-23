
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace JSMusic.DTOs
{
    public class MusicaCadastroDTO
    {
        [Required]
        public string Nome { get; set; } = string.Empty;

        [Range(1, int.MaxValue)]
        public int Duracao { get; set; }

        [Required]
        public IFormFile? Audio { get; set; }

        public IFormFile? Imagem { get; set; }
    }

    public class MusicaAtualizarDTO
    {
        [Required]
        public string Nome { get; set; } = string.Empty;

        [Range(1, int.MaxValue)]
        public int Duracao { get; set; }

        public IFormFile? Audio { get; set; }

        public IFormFile? Imagem { get; set; }
    }

    public class MusicaRespostaDTO
    {
        public int IdMusica { get; set; }

        public string Nome { get; set; } = string.Empty;

        public int Duracao { get; set; }

        public string UrlAudio { get; set; } = string.Empty;

        public string? UrlImagem { get; set; }
    }
}
