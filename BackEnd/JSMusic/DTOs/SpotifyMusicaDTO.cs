
namespace JSMusic.DTOs
{
    public class SpotifyMusicaDTO
    {
        public string SpotifyId { get; set; } = null!;
        public string Nome { get; set; } = null!;
        public List<string> Artistas { get; set; } = new();
        public string? Album { get; set; }
        public string? UrlImagem { get; set; }
        public string? PreviewUrl { get; set; }
        public string? SpotifyUrl { get; set; }
        public int DuracaoMs { get; set; }
    }
}
