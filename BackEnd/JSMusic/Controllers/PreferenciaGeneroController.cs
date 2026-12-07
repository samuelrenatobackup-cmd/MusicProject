
using JSMusic.DTOs;
using JSMusic.Interfaces;
using JSMusic.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace JSMusic.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PreferenciaGeneroController : ControllerBase
    {
        private readonly IPreferenciaGeneroRepository _repository;
        private readonly AppDbContext _context;

        public PreferenciaGeneroController(
            IPreferenciaGeneroRepository repository,
            AppDbContext context)
        {
            _repository = repository;
            _context = context;
        }

        // OBTER ID DO USUÁRIO LOGADO
        private int? ObterIdUsuario()
        {
            var idClaim = User.FindFirst(
                ClaimTypes.NameIdentifier
            )?.Value;

            if (!int.TryParse(idClaim, out int idUsuario))
                return null;

            return idUsuario;
        }

        // CONSULTAR PREFERÊNCIAS
        [HttpGet]
        public async Task<IActionResult> Listar()
        {
            var idUsuario = ObterIdUsuario();

            if (idUsuario == null)
                return Unauthorized("Sessão inválida.");

            var generos = await _repository.ListarPorUsuarioAsync(
                idUsuario.Value
            );

            var usuario = await _context.Usuarios
                .AsNoTracking()
                .FirstOrDefaultAsync(u => u.IdUsuario == idUsuario.Value);

            if (usuario == null)
                return NotFound("Usuário não encontrado.");

            var resposta = new PreferenciaGeneroRespostaDTO
            {
                IdUsuario = idUsuario.Value,
                Generos = generos,
                PreferenciasConfiguradas = usuario.PreferenciasConfiguradas
            };

            return Ok(resposta);
        }

        // CADASTRAR OU ATUALIZAR PREFERÊNCIAS
        [HttpPost]
        public async Task<IActionResult> Salvar(
            [FromBody] PreferenciaGeneroDTO dto)
        {
            var idUsuario = ObterIdUsuario();

            if (idUsuario == null)
                return Unauthorized("Sessão inválida.");

            if (dto.Generos == null || dto.Generos.Count == 0)
                return BadRequest("Selecione pelo menos um gênero.");

            if (dto.Generos.Any(g =>
                string.IsNullOrWhiteSpace(g) || g.Trim().Length > 50))
            {
                return BadRequest(
                    "Os gêneros devem possuir entre 1 e 50 caracteres."
                );
            }

            var salvou = await _repository.SalvarAsync(
                idUsuario.Value,
                dto.Generos
            );

            if (!salvou)
                return NotFound("Usuário não encontrado.");

            var generosSalvos = await _repository.ListarPorUsuarioAsync(
                idUsuario.Value
            );

            return Ok(new PreferenciaGeneroRespostaDTO
            {
                IdUsuario = idUsuario.Value,
                Generos = generosSalvos,
                PreferenciasConfiguradas = true
            });
        }
    }
}
