
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace JSMusic.Services
{
    public class SpotifyAuthService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;

        public SpotifyAuthService(
            HttpClient httpClient,
            IConfiguration configuration)
        {
            _httpClient = httpClient;
            _configuration = configuration;
        }

        private string ObterCredenciais()
        {
            var clientId = _configuration["Spotify:ClientId"];
            var clientSecret = _configuration["Spotify:ClientSecret"];

            if (string.IsNullOrWhiteSpace(clientId) ||
                string.IsNullOrWhiteSpace(clientSecret))
            {
                throw new InvalidOperationException(
                    "Credenciais do Spotify não configuradas.");
            }

            return Convert.ToBase64String(
                Encoding.UTF8.GetBytes($"{clientId}:{clientSecret}")
            );
        }

        public string GerarUrlAutorizacao(string state)
        {
            var clientId = _configuration["Spotify:ClientId"];
            var redirectUri = _configuration["Spotify:RedirectUri"];

            if (string.IsNullOrWhiteSpace(clientId) ||
                string.IsNullOrWhiteSpace(redirectUri))
            {
                throw new InvalidOperationException(
                    "Configurações do Spotify não encontradas.");
            }

            var scopes = string.Join(" ", new[]
            {
                "streaming",
                "user-read-email",
                "user-read-private",
                "user-read-playback-state",
                "user-modify-playback-state"
            });

            var parametros = new Dictionary<string, string>
            {
                ["client_id"] = clientId,
                ["response_type"] = "code",
                ["redirect_uri"] = redirectUri,
                ["scope"] = scopes,
                ["state"] = state
            };

            return "https://accounts.spotify.com/authorize?" +
                string.Join("&", parametros.Select(p =>
                    $"{Uri.EscapeDataString(p.Key)}=" +
                    $"{Uri.EscapeDataString(p.Value)}"));
        }

        // TROCAR CÓDIGO POR TOKENS
        public async Task<SpotifyTokenResponse> TrocarCodigoPorTokenAsync(
            string code)
        {
            var redirectUri = _configuration["Spotify:RedirectUri"];

            if (string.IsNullOrWhiteSpace(redirectUri))
                throw new InvalidOperationException(
                    "Redirect URI não configurada.");

            using var request = new HttpRequestMessage(
                HttpMethod.Post,
                "https://accounts.spotify.com/api/token"
            );

            request.Headers.Authorization =
                new AuthenticationHeaderValue(
                    "Basic",
                    ObterCredenciais()
                );

            request.Content = new FormUrlEncodedContent(
                new Dictionary<string, string>
                {
                    ["grant_type"] = "authorization_code",
                    ["code"] = code,
                    ["redirect_uri"] = redirectUri
                }
            );

            using var response = await _httpClient.SendAsync(request);

            var conteudo = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new HttpRequestException(
                    $"Erro ao obter tokens do Spotify: {conteudo}");

            return JsonSerializer.Deserialize<SpotifyTokenResponse>(
                conteudo
            ) ?? throw new InvalidOperationException(
                "Resposta inválida do Spotify.");
        }

        // BUSCAR PERFIL DA CONTA SPOTIFY
        public async Task<SpotifyProfileResponse> ObterPerfilAsync(
            string accessToken)
        {
            using var request = new HttpRequestMessage(
                HttpMethod.Get,
                "https://api.spotify.com/v1/me"
            );

            request.Headers.Authorization =
                new AuthenticationHeaderValue(
                    "Bearer",
                    accessToken
                );

            using var response = await _httpClient.SendAsync(request);

            var conteudo = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new HttpRequestException(
                    $"Erro ao consultar perfil Spotify: {conteudo}");

            return JsonSerializer.Deserialize<SpotifyProfileResponse>(
                conteudo
            ) ?? throw new InvalidOperationException(
                "Perfil Spotify inválido.");
        }

        // RENOVAR ACCESS TOKEN
        public async Task<SpotifyTokenResponse> RenovarTokenAsync(
            string refreshToken)
        {
            using var request = new HttpRequestMessage(
                HttpMethod.Post,
                "https://accounts.spotify.com/api/token"
            );

            request.Headers.Authorization =
                new AuthenticationHeaderValue(
                    "Basic",
                    ObterCredenciais()
                );

            request.Content = new FormUrlEncodedContent(
                new Dictionary<string, string>
                {
                    ["grant_type"] = "refresh_token",
                    ["refresh_token"] = refreshToken
                }
            );

            using var response = await _httpClient.SendAsync(request);

            var conteudo = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new HttpRequestException(
                    $"Erro ao renovar token Spotify: {conteudo}");

            var resultado =
                JsonSerializer.Deserialize<SpotifyTokenResponse>(conteudo)
                ?? throw new InvalidOperationException(
                    "Resposta inválida ao renovar token.");

            // O Spotify pode não devolver um novo Refresh Token.
            resultado.RefreshToken ??= refreshToken;

            return resultado;
        }
    }

    public class SpotifyTokenResponse
    {
        [JsonPropertyName("access_token")]
        public string AccessToken { get; set; } = string.Empty;

        [JsonPropertyName("token_type")]
        public string TokenType { get; set; } = string.Empty;

        [JsonPropertyName("expires_in")]
        public int ExpiresIn { get; set; }

        [JsonPropertyName("refresh_token")]
        public string? RefreshToken { get; set; }

        [JsonPropertyName("scope")]
        public string Scope { get; set; } = string.Empty;
    }

    public class SpotifyProfileResponse
    {
        [JsonPropertyName("id")]
        public string Id { get; set; } = string.Empty;

        [JsonPropertyName("display_name")]
        public string? DisplayName { get; set; }

        [JsonPropertyName("email")]
        public string? Email { get; set; }
    }
}
