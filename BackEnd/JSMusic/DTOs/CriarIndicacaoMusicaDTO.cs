
using System.ComponentModel.DataAnnotations;

namespace JSMusic.DTOs.IndicacaoMusica;

public class CriarIndicacaoMusicaDTO
{
    [Required]
    public string SpotifyId { get; set; } = null!;

    [Required]
    [MaxLength(200)]
    public string Nome { get; set; } = null!;

    [MaxLength(500)]
    public string? Artistas { get; set; }

    [MaxLength(200)]
    public string? Album { get; set; }

    [Range(0, int.MaxValue)]
    public int DuracaoMs { get; set; }

    public string? UrlImagem { get; set; }

    public string? SpotifyUrl { get; set; }
}
