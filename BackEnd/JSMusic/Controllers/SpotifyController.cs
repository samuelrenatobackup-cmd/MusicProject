
using JSMusic.Services;
using Microsoft.AspNetCore.Mvc;

namespace JSMusic.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SpotifyController : ControllerBase
    {
        private readonly SpotifyService _spotifyService;

        public SpotifyController(SpotifyService spotifyService)
        {
            _spotifyService = spotifyService;
        }

        [HttpGet("pesquisar")]
        public async Task<IActionResult> Pesquisar(
            [FromQuery] string genero,
            [FromQuery] int limite = 20)
        {
            if (string.IsNullOrWhiteSpace(genero))
                return BadRequest("Informe um gênero.");

            try
            {
                var musicas = await _spotifyService
                    .PesquisarMusicasPorGeneroAsync(genero, limite);

                return Ok(musicas);
            }
            catch (HttpRequestException ex)
            {
                return StatusCode(502, ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
    }
}
