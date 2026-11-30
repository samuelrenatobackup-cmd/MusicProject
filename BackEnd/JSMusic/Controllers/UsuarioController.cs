
using JSMusic.DTOs;
using JSMusic.Interfaces;
using JSMusic.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace JSMusic.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsuarioController : ControllerBase
    {
        private readonly IUsuarioRepository _repository;
        private readonly IPasswordHasher<Usuario> _passwordHasher;
        private readonly IConfiguration _configuration;

        public UsuarioController(
            IUsuarioRepository repository,
            IPasswordHasher<Usuario> passwordHasher,
            IConfiguration configuration)
        {
            _repository = repository;
            _passwordHasher = passwordHasher;
            _configuration = configuration;
        }

        private static UsuarioRespostaDTO Mapear(Usuario usuario)
        {
            return new UsuarioRespostaDTO
            {
                IdUsuario = usuario.IdUsuario,
                Nome = usuario.Nome,
                Email = usuario.Email,
                TipoUsuario = usuario.TipoUsuario
            };
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<UsuarioRespostaDTO>>> Listar()
        {
            var usuarios = await _repository.ListarAsync();

            return Ok(usuarios.Select(Mapear));
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<UsuarioRespostaDTO>> BuscarPorId(int id)
        {
            var usuario = await _repository.BuscarPorIdAsync(id);

            if (usuario == null)
                return NotFound("Usuário não encontrado.");

            return Ok(Mapear(usuario));
        }

        [HttpPost]
        public async Task<IActionResult> Cadastrar(UsuarioCadastroDTO dto)
        {
            if (await _repository.EmailExisteAsync(dto.Email))
                return Conflict("Este e-mail já está cadastrado.");

            var usuario = new Usuario
            {
                Nome = dto.Nome,
                Email = dto.Email,
                TipoUsuario = "Usuario"
            };

            usuario.Senha = _passwordHasher.HashPassword(usuario, dto.Senha);

            await _repository.CadastrarAsync(usuario);

            return CreatedAtAction(
                nameof(BuscarPorId),
                new { id = usuario.IdUsuario },
                Mapear(usuario)
            );
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(UsuarioLoginDTO dto)
        {
            var usuario = await _repository.BuscarPorEmailAsync(dto.Email);

            if (usuario == null)
                return Unauthorized("E-mail ou senha inválidos.");

            var resultado = _passwordHasher.VerifyHashedPassword(
                usuario,
                usuario.Senha,
                dto.Senha
            );

            bool senhaValida = resultado != PasswordVerificationResult.Failed;

            // Compatibilidade com usuários cadastrados usando SHA2-256 diretamente no SQL
            if (!senhaValida && usuario.Senha.Length == 64)
            {
                var hashInformado = Convert.ToHexString(
                    SHA256.HashData(Encoding.UTF8.GetBytes(dto.Senha))
                );

                senhaValida = CryptographicOperations.FixedTimeEquals(
                    Encoding.ASCII.GetBytes(usuario.Senha.ToUpperInvariant()),
                    Encoding.ASCII.GetBytes(hashInformado)
                );
            }

            if (!senhaValida)
                return Unauthorized("E-mail ou senha inválidos.");

            var token = GerarToken(usuario);

            return Ok(new
            {
                mensagem = "Login realizado com sucesso!",
                usuario = Mapear(usuario),
                token = token
            });
        }


        private string GerarToken(Usuario usuario)
        {
            var jwtKey = _configuration["Jwt:Key"]!;
            var issuer = _configuration["Jwt:Issuer"]!;
            var audience = _configuration["Jwt:Audience"]!;

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, usuario.IdUsuario.ToString()),
                new Claim(ClaimTypes.Name, usuario.Nome),
                new Claim(ClaimTypes.Email, usuario.Email),
                new Claim(ClaimTypes.Role, usuario.TipoUsuario)
            };

            var chave = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtKey)
            );

            var credenciais = new SigningCredentials(
                chave,
                SecurityAlgorithms.HmacSha256
            );

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: DateTime.UtcNow.AddHours(2),
                signingCredentials: credenciais
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Atualizar(int id, UsuarioAtualizarDTO dto)
        {
            var usuario = await _repository.BuscarPorIdAsync(id);

            if (usuario == null)
                return NotFound("Usuário não encontrado.");

            if (!string.Equals(
                usuario.Email,
                dto.Email,
                StringComparison.OrdinalIgnoreCase
            ) && await _repository.EmailExisteAsync(dto.Email))
            {
                return Conflict("Este e-mail já está cadastrado.");
            }

            usuario.Nome = dto.Nome;
            usuario.Email = dto.Email;

            await _repository.AtualizarAsync(usuario);

            return NoContent();
        }
    }
}
