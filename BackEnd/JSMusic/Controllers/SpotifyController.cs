
using JSMusic.Interfaces;
using JSMusic.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace JSMusic.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SpotifyController : ControllerBase
    {
        private readonly SpotifyService _spotifyService;
        private readonly SpotifyAuthService _spotifyAuth;
        private readonly IUsuarioRepository _usuarioRepository;
        private readonly IDataProtector _protector;

        public SpotifyController(
            SpotifyService spotifyService,
            SpotifyAuthService spotifyAuth,
            IUsuarioRepository usuarioRepository,
            IDataProtectionProvider dataProtectionProvider)
        {
            _spotifyService = spotifyService;
            _spotifyAuth = spotifyAuth;
            _usuarioRepository = usuarioRepository;

            _protector = dataProtectionProvider.CreateProtector(
                "JSMusic.SpotifyTokens.v1"
            );
        }

        // PESQUISAR MÚSICAS POR NOME, ARTISTA, ÁLBUM OU GÊNERO
        [HttpGet("pesquisar")]
        public async Task<IActionResult> Pesquisar(
            [FromQuery] string pesquisa,
            [FromQuery] int limite = 10)
        {
            if (string.IsNullOrWhiteSpace(pesquisa))
                return BadRequest("Informe o que deseja pesquisar.");

            try
            {
                var musicas = await _spotifyService
                    .PesquisarMusicasAsync(pesquisa, limite);

                return Ok(musicas);
            }
            catch (HttpRequestException)
            {
                return StatusCode(
                    502,
                    "Não foi possível consultar o catálogo Spotify."
                );
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        // INICIAR CONEXÃO COM SPOTIFY
        [Authorize]
        [HttpGet("login")]
        public IActionResult Login()
        {
            var state = Convert.ToHexString(
                RandomNumberGenerator.GetBytes(32)
            );

            Response.Cookies.Append(
                "Spotify.State",
                state,
                new CookieOptions
                {
                    HttpOnly = true,
                    Secure = Request.IsHttps,
                    SameSite = SameSiteMode.Lax,
                    Path = "/",
                    MaxAge = TimeSpan.FromMinutes(10),
                    IsEssential = true
                }
            );

            return Redirect(
                _spotifyAuth.GerarUrlAutorizacao(state)
            );
        }

        // RECEBER RETORNO DO SPOTIFY
        [Authorize]
        [HttpGet("/callback")]
        public async Task<IActionResult> Callback(
            [FromQuery] string? code,
            [FromQuery] string? state,
            [FromQuery] string? error)
        {
            var stateSalvo = Request.Cookies["Spotify.State"];

            Response.Cookies.Delete(
                "Spotify.State",
                new CookieOptions
                {
                    Path = "/",
                    Secure = Request.IsHttps,
                    SameSite = SameSiteMode.Lax
                }
            );

            if (!string.IsNullOrEmpty(error))
                return BadRequest("Autorização Spotify recusada.");

            if (string.IsNullOrWhiteSpace(state) ||
                string.IsNullOrWhiteSpace(stateSalvo))
            {
                return BadRequest("Estado de autorização inválido.");
            }

            var stateInformadoBytes = Encoding.UTF8.GetBytes(state);
            var stateSalvoBytes = Encoding.UTF8.GetBytes(stateSalvo);

            if (stateInformadoBytes.Length != stateSalvoBytes.Length ||
                !CryptographicOperations.FixedTimeEquals(
                    stateInformadoBytes,
                    stateSalvoBytes))
            {
                return BadRequest("Estado de autorização inválido.");
            }

            if (string.IsNullOrWhiteSpace(code))
                return BadRequest("Código de autorização não recebido.");

            // IDENTIFICAR USUÁRIO AUTENTICADO NO JSMUSIC
            var idClaim = User.FindFirst(
                ClaimTypes.NameIdentifier
            )?.Value;

            if (!int.TryParse(idClaim, out int idUsuario))
                return Unauthorized("Sessão JSMusic inválida.");

            var usuario = await _usuarioRepository
                .BuscarPorIdAsync(idUsuario);

            if (usuario == null || !usuario.Ativo)
                return Unauthorized("Usuário não encontrado ou inativo.");

            try
            {
                // TROCAR CÓDIGO POR TOKENS
                var tokens = await _spotifyAuth
                    .TrocarCodigoPorTokenAsync(code);

                if (string.IsNullOrWhiteSpace(tokens.AccessToken))
                    return BadRequest("Access Token não recebido.");

                // CONSULTAR PERFIL SPOTIFY
                var perfil = await _spotifyAuth
                    .ObterPerfilAsync(tokens.AccessToken);

                if (string.IsNullOrWhiteSpace(perfil.Id))
                    return BadRequest("ID Spotify não recebido.");

                if (string.IsNullOrWhiteSpace(tokens.RefreshToken))
                    return BadRequest("Refresh Token não recebido.");

                // SALVAR DADOS NA CONTA JSMUSIC
                usuario.SpotifyId = perfil.Id;

                usuario.SpotifyAccessToken =
                    _protector.Protect(tokens.AccessToken);

                usuario.SpotifyRefreshToken =
                    _protector.Protect(tokens.RefreshToken);

                usuario.SpotifyTokenExpiraEm =
                    DateTime.UtcNow.AddSeconds(tokens.ExpiresIn);

                await _usuarioRepository.AtualizarAsync(usuario);

                return Ok(new
                {
                    mensagem = "Spotify conectado com sucesso!",
                    spotifyId = perfil.Id,
                    nomeSpotify = perfil.DisplayName
                });
            }
            catch (HttpRequestException)
            {
                return StatusCode(
                    502,
                    "Não foi possível concluir a conexão com o Spotify."
                );
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
    }
}
