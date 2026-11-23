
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
                Nome = musica.Nome,
                Duracao = musica.Duracao,
                UrlAudio = musica.UrlAudio,
                UrlImagem = musica.UrlImagem
            };
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<MusicaRespostaDTO>>> Listar()
        {
            var musicas = await _repository.ListarAsync();

            return Ok(musicas.Select(Mapear));
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<MusicaRespostaDTO>> BuscarPorId(int id)
        {
            var musica = await _repository.BuscarPorIdAsync(id);

            if (musica == null)
                return NotFound("Música não encontrada.");

            return Ok(Mapear(musica));
        }

        [HttpGet("buscar")]
        public async Task<ActionResult<IEnumerable<MusicaRespostaDTO>>> BuscarPorNome(
            [FromQuery] string nome)
        {
            if (string.IsNullOrWhiteSpace(nome))
                return BadRequest("Informe o nome da música.");

            var musicas = await _repository.BuscarPorNomeAsync(nome);

            return Ok(musicas.Select(Mapear));
        }

        [HttpGet("genero/{idGenero}")]
        public async Task<ActionResult<IEnumerable<MusicaRespostaDTO>>> ListarPorGenero(
            int idGenero)
        {
            var musicas = await _repository.ListarPorGeneroAsync(idGenero);

            return Ok(musicas.Select(Mapear));
        }

        [HttpGet("artista/{idArtista}")]
        public async Task<ActionResult<IEnumerable<MusicaRespostaDTO>>> ListarPorArtista(
            int idArtista)
        {
            var musicas = await _repository.ListarPorArtistaAsync(idArtista);

            return Ok(musicas.Select(Mapear));
        }

        [HttpGet("album/{idAlbum}")]
        public async Task<ActionResult<IEnumerable<MusicaRespostaDTO>>> ListarPorAlbum(
            int idAlbum)
        {
            var musicas = await _repository.ListarPorAlbumAsync(idAlbum);

            return Ok(musicas.Select(Mapear));
        }

        [HttpPost]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> Cadastrar(
            [FromForm] MusicaCadastroDTO dto)
        {
            if (dto.Audio == null || dto.Audio.Length == 0)
                return BadRequest("O áudio é obrigatório.");

            var urlAudio = await _cloudinaryRepository.UploadAudioAsync(dto.Audio);

            var musica = new Musica
            {
                Nome = dto.Nome,
                Duracao = dto.Duracao,
                UrlAudio = urlAudio
            };

            if (dto.Imagem != null && dto.Imagem.Length > 0)
            {
                musica.UrlImagem =
                    await _cloudinaryRepository.UploadImagemAsync(dto.Imagem);
            }

            await _repository.CadastrarAsync(musica);

            return CreatedAtAction(
                nameof(BuscarPorId),
                new { id = musica.IdMusica },
                Mapear(musica)
            );
        }

        [HttpPut("{id}")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> Atualizar(
            int id,
            [FromForm] MusicaAtualizarDTO dto)
        {
            var musica = await _repository.BuscarPorIdAsync(id);

            if (musica == null)
                return NotFound("Música não encontrada.");

            musica.Nome = dto.Nome;
            musica.Duracao = dto.Duracao;

            if (dto.Audio != null && dto.Audio.Length > 0)
            {
                musica.UrlAudio =
                    await _cloudinaryRepository.UploadAudioAsync(dto.Audio);
            }

            if (dto.Imagem != null && dto.Imagem.Length > 0)
            {
                musica.UrlImagem =
                    await _cloudinaryRepository.UploadImagemAsync(dto.Imagem);
            }

            await _repository.AtualizarAsync(musica);

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Excluir(int id)
        {
            var musica = await _repository.BuscarPorIdAsync(id);

            if (musica == null)
                return NotFound("Música não encontrada.");

            await _repository.ExcluirAsync(id);

            return NoContent();
        }
    }
}
