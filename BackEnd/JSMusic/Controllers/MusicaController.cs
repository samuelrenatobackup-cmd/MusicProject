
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
        private readonly ICloudinaryRepository _cloudinaryRepository;

        public MusicaController(
            IMusicaRepository repository,
            ICloudinaryRepository cloudinaryRepository)
        {
            _repository = repository;
            _cloudinaryRepository = cloudinaryRepository;
        }

        private static MusicaRespostaDTO Mapear(Musica musica)
        {
            return new MusicaRespostaDTO
            {
                IdMusica = musica.IdMusica,
                SpotifyId = musica.SpotifyId,
                Nome = musica.Nome,

                Artistas = musica.Artistas?
                    .Split(", ", StringSplitOptions.RemoveEmptyEntries)
                    .ToList() ?? new List<string>(),

                Album = musica.Album,
                UrlImagem = musica.UrlImagem,
                SpotifyUrl = musica.SpotifyUrl,
                DuracaoMs = musica.DuracaoMs,
                UrlAudio = musica.UrlAudio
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

        // Buscar música pelo nome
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
        [Consumes("multipart/form-data")]
        public async Task<ActionResult<MusicaRespostaDTO>> Cadastrar(
            [FromForm] MusicaSpotifyDTO dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var musicaExistente =
                await _repository.BuscarPorSpotifyIdAsync(dto.SpotifyId);

            if (musicaExistente != null)
                return Conflict("Essa música já está cadastrada.");

            string? urlAudio = null;

            if (dto.Audio != null && dto.Audio.Length > 0)
            {
                urlAudio = await _cloudinaryRepository.UploadAudioAsync(dto.Audio);
            }

            var musica = new Musica
            {
                SpotifyId = dto.SpotifyId,
                Nome = dto.Nome,
                Artistas = string.Join(", ", dto.Artistas),
                Album = dto.Album,
                UrlImagem = dto.UrlImagem,
                SpotifyUrl = dto.SpotifyUrl,
                DuracaoMs = dto.DuracaoMs,
                UrlAudio = urlAudio
            };

            await _repository.CadastrarAsync(musica);

            return CreatedAtAction(
                nameof(BuscarPorId),
                new { id = musica.IdMusica },
                Mapear(musica)
            );
        }

        // Atualizar ou adicionar áudio de uma música existente
        [HttpPut("{id:int}/audio")]
        [Consumes("multipart/form-data")]
        public async Task<ActionResult<MusicaRespostaDTO>> AtualizarAudio(
            int id,
            [FromForm] AtualizarAudioDTO dto)
        {
            if (dto.Audio == null || dto.Audio.Length == 0)
                return BadRequest("Selecione um arquivo de áudio.");

            var musica = await _repository.BuscarPorIdAsync(id);

            if (musica == null)
                return NotFound("Música não encontrada.");

            var urlAudio =
                await _cloudinaryRepository.UploadAudioAsync(dto.Audio);

            musica.UrlAudio = urlAudio;

            await _repository.AtualizarAsync(musica);

            return Ok(Mapear(musica));
        }
    }
}
