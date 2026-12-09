
using JSMusic.DTOs;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace JSMusic.Services
{
    public class SpotifyService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;

        public SpotifyService(
            HttpClient httpClient,
            IConfiguration configuration)
        {
            _httpClient = httpClient;
            _configuration = configuration;
        }

        public async Task<string> ObterTokenAsync()
        {
            var clientId = _configuration["Spotify:ClientId"];
            var clientSecret = _configuration["Spotify:ClientSecret"];

            if (string.IsNullOrWhiteSpace(clientId) ||
                string.IsNullOrWhiteSpace(clientSecret))
            {
                throw new InvalidOperationException(
                    "Credenciais do Spotify não configuradas.");
            }

            var credenciais = Convert.ToBase64String(
                Encoding.UTF8.GetBytes(
                    $"{clientId}:{clientSecret}"
                )
            );

            using var request = new HttpRequestMessage(
                HttpMethod.Post,
                "https://accounts.spotify.com/api/token"
            );

            request.Headers.Authorization =
                new AuthenticationHeaderValue("Basic", credenciais);

            request.Content = new FormUrlEncodedContent(
                new Dictionary<string, string>
                {
                    { "grant_type", "client_credentials" }
                }
            );

            using var response = await _httpClient.SendAsync(request);

            var conteudo = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException(
                    $"Erro na autenticação Spotify: {(int)response.StatusCode} - {conteudo}"
                );
            }

            using var json = JsonDocument.Parse(conteudo);

            return json.RootElement
                .GetProperty("access_token")
                .GetString()!;
        }

        // PESQUISAR MÚSICAS POR NOME, ARTISTA, ÁLBUM OU GÊNERO
        public async Task<List<SpotifyMusicaDTO>>
            PesquisarMusicasAsync(string pesquisa, int limite = 10)
        {
            if (string.IsNullOrWhiteSpace(pesquisa))
                throw new ArgumentException("Pesquisa não informada.");

            limite = Math.Clamp(limite, 1, 50);

            var token = await ObterTokenAsync();

            var url =
                "https://api.spotify.com/v1/search" +
                $"?q={Uri.EscapeDataString(pesquisa.Trim())}" +
                "&type=track" +
                $"&limit={limite}" +
                "&market=BR";

            using var request = new HttpRequestMessage(
                HttpMethod.Get,
                url
            );

            request.Headers.Authorization =
                new AuthenticationHeaderValue("Bearer", token);

            using var response = await _httpClient.SendAsync(request);

            var conteudo = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException(
                    $"Erro na pesquisa Spotify: {(int)response.StatusCode} - {conteudo}"
                );
            }

            using var json = JsonDocument.Parse(conteudo);

            var musicas = new List<SpotifyMusicaDTO>();

            var tracks = json.RootElement
                .GetProperty("tracks")
                .GetProperty("items");

            foreach (var track in tracks.EnumerateArray())
            {
                var artistas = track.GetProperty("artists")
                    .EnumerateArray()
                    .Select(a => a.GetProperty("name").GetString()!)
                    .ToList();

                string? imagem = null;

                var imagens = track.GetProperty("album")
                    .GetProperty("images");

                if (imagens.GetArrayLength() > 0)
                {
                    imagem = imagens[0]
                        .GetProperty("url")
                        .GetString();
                }

                string? spotifyUrl = null;

                if (track.GetProperty("external_urls")
                    .TryGetProperty("spotify", out var link))
                {
                    spotifyUrl = link.GetString();
                }

                string? previewUrl = null;

                if (track.TryGetProperty("preview_url", out var preview))
                {
                    previewUrl = preview.ValueKind == JsonValueKind.String
                        ? preview.GetString()
                        : null;
                }

                musicas.Add(new SpotifyMusicaDTO
                {
                    SpotifyId = track.GetProperty("id").GetString()!,
                    Nome = track.GetProperty("name").GetString()!,
                    Artistas = artistas,
                    Album = track.GetProperty("album")
                        .GetProperty("name").GetString(),
                    UrlImagem = imagem,
                    PreviewUrl = previewUrl,
                    SpotifyUrl = spotifyUrl,
                    DuracaoMs = track.GetProperty("duration_ms").GetInt32()
                });
            }

            return musicas;
        }
    }
}
