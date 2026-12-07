
using JSMusic.DTOs;
using JSMusic.Interfaces;
using JSMusic.Models;
using Microsoft.AspNetCore.Mvc;

namespace JSMusic.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MusicaController : ControllerBase
    {
        private readonly IMusicaRepository _repository;

        public MusicaController(IMusicaRepository repository)
        {
            _repository = repository;
        }

        private static MusicaRespostaDTO Mapear(Musica musica)
        {
            return new MusicaRespostaDTO
            {
                IdMusica = musica.IdMusica,
                SpotifyId = musica.SpotifyId,
                Nome = musica.Nome
            };
        }

        // Listar músicas cadastradas
        [HttpGet]
        public async Task<ActionResult<IEnumerable<MusicaRespostaDTO>>> Listar()
        {
            var musicas = await _repository.ListarAsync();

            return Ok(musicas.Select(Mapear));
        }

        // Buscar música pelo ID interno
        [HttpGet("{id:int}")]
        public async Task<ActionResult<MusicaRespostaDTO>> BuscarPorId(int id)
        {
            var musica = await _repository.BuscarPorIdAsync(id);

            if (musica == null)
                return NotFound("Música não encontrada.");

            return Ok(Mapear(musica));
        }

        // Buscar música pelo nome no banco
        [HttpGet("buscar")]
        public async Task<ActionResult<IEnumerable<MusicaRespostaDTO>>> BuscarPorNome(
            [FromQuery] string nome)
        {
            if (string.IsNullOrWhiteSpace(nome))
                return BadRequest("Informe o nome da música.");

            var musicas = await _repository.BuscarPorNomeAsync(nome);

            return Ok(musicas.Select(Mapear));
        }

        // Cadastrar música recebida do Spotify
        [HttpPost]
        public async Task<ActionResult<MusicaRespostaDTO>> Cadastrar(
            [FromBody] MusicaSpotifyDTO dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var musicaExistente =
                await _repository.BuscarPorSpotifyIdAsync(dto.SpotifyId);

            if (musicaExistente != null)
                return Ok(Mapear(musicaExistente));

            var musica = new Musica
            {
                SpotifyId = dto.SpotifyId,
                Nome = dto.Nome
            };

            await _repository.CadastrarAsync(musica);

            return CreatedAtAction(
                nameof(BuscarPorId),
                new { id = musica.IdMusica },
                Mapear(musica)
            );
        }
    }
}
