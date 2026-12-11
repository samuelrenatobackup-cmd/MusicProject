
using JSMusic.DTOs;
using JSMusic.Interfaces;
using JSMusic.Models;
using Microsoft.AspNetCore.Authorization;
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
        private readonly ICloudinaryRepository _cloudinaryRepository;

        public UsuarioController(
            IUsuarioRepository repository,
            IPasswordHasher<Usuario> passwordHasher,
            IConfiguration configuration,
            ICloudinaryRepository cloudinaryRepository)
        {
            _repository = repository;
            _passwordHasher = passwordHasher;
            _configuration = configuration;
            _cloudinaryRepository = cloudinaryRepository;
        }

        // MAPEAR USUARIO PARA DTO
        private static UsuarioRespostaDTO Mapear(Usuario usuario)
        {
            return new UsuarioRespostaDTO
            {
                IdUsuario = usuario.IdUsuario,
                Nome = usuario.Nome,
                Email = usuario.Email,
                TipoUsuario = usuario.TipoUsuario,
                Ativo = usuario.Ativo,
                UrlImagem = usuario.UrlImagem
            };
        }

        // LISTAR USUARIOS
        [HttpGet]
        public async Task<IActionResult> Listar()
        {
            var usuarios = await _repository.ListarAsync();

            return Ok(usuarios.Select(Mapear));
        }

        // BUSCAR USUARIO POR ID
        [HttpGet("{id:int}")]
        public async Task<IActionResult> BuscarPorId(int id)
        {
            var usuario = await _repository.BuscarPorIdAsync(id);

            if (usuario == null)
                return NotFound(new { mensagem = "Usuário não encontrado." });

            return Ok(Mapear(usuario));
        }

        // CADASTRAR USUARIO
        [HttpPost]
        public async Task<IActionResult> Cadastrar(UsuarioCadastroDTO dto)
        {
            if (await _repository.EmailExisteAsync(dto.Email))
            {
                return BadRequest(new
                {
                    mensagem = "Este e-mail já está cadastrado."
                });
            }

            var usuario = new Usuario
            {
                Nome = dto.Nome,
                Email = dto.Email,
                TipoUsuario = dto.TipoUsuario,
                Ativo = true
            };

            usuario.Senha = _passwordHasher.HashPassword(usuario, dto.Senha);

            await _repository.CadastrarAsync(usuario);

            return CreatedAtAction(
                nameof(BuscarPorId),
                new { id = usuario.IdUsuario },
                Mapear(usuario)
            );
        }

        // LOGIN
        [HttpPost("login")]
        public async Task<IActionResult> Login(UsuarioLoginDTO dto)
        {
            var usuario = await _repository.BuscarPorEmailAsync(dto.Email);

            if (usuario == null || !usuario.Ativo)
            {
                return Unauthorized(new
                {
                    mensagem = "E-mail ou senha inválidos."
                });
            }

            var resultado = _passwordHasher.VerifyHashedPassword(
                usuario,
                usuario.Senha,
                dto.Senha
            );

            // Compatibilidade com senhas antigas em SHA256
            if (resultado == PasswordVerificationResult.Failed)
            {
                using var sha256 = SHA256.Create();

                var hash = sha256.ComputeHash(
                    Encoding.UTF8.GetBytes(dto.Senha)
                );

                var senhaSHA256 = Convert.ToHexString(hash);

                if (!string.Equals(
                    senhaSHA256,
                    usuario.Senha,
                    StringComparison.OrdinalIgnoreCase))
                {
                    return Unauthorized(new
                    {
                        mensagem = "E-mail ou senha inválidos."
                    });
                }

                // Atualiza para o formato seguro do PasswordHasher
                usuario.Senha = _passwordHasher.HashPassword(
                    usuario,
                    dto.Senha
                );

                await _repository.AtualizarAsync(usuario);
            }
            else if (resultado == PasswordVerificationResult.SuccessRehashNeeded)
            {
                usuario.Senha = _passwordHasher.HashPassword(
                    usuario,
                    dto.Senha
                );

                await _repository.AtualizarAsync(usuario);
            }

            var token = GerarToken(usuario);

            Response.Cookies.Append("JSMusic.Auth", token, new CookieOptions
            {
                HttpOnly = true,
                Secure = !HttpContext.RequestServices
                    .GetRequiredService<IWebHostEnvironment>()
                    .IsDevelopment(),
                SameSite = SameSiteMode.Lax,
                Expires = DateTime.UtcNow.AddHours(2),
                Path = "/"
            });

            return Ok(new
            {
                mensagem = "Login realizado com sucesso.",
                usuario = Mapear(usuario)
            });
        }

        // VERIFICAR SESSAO
        [Authorize]
        [HttpGet("sessao")]
        public async Task<IActionResult> VerificarSessao()
        {
            var idUsuarioClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier
            );

            if (!int.TryParse(idUsuarioClaim, out int idUsuario))
            {
                return Unauthorized(new
                {
                    mensagem = "Sessão inválida."
                });
            }

            var usuario = await _repository.BuscarPorIdAsync(idUsuario);

            if (usuario == null || !usuario.Ativo)
            {
                return Unauthorized(new
                {
                    mensagem = "Usuário não encontrado ou inativo."
                });
            }

            return Ok(new
            {
                usuario = Mapear(usuario)
            });
        }

        // GERAR TOKEN JWT
        private string GerarToken(Usuario usuario)
        {
            var chave = _configuration["Jwt:Key"];
            var issuer = _configuration["Jwt:Issuer"];
            var audience = _configuration["Jwt:Audience"];

            if (string.IsNullOrWhiteSpace(chave))
                throw new InvalidOperationException(
                    "A chave JWT não foi configurada."
                );

            if (string.IsNullOrWhiteSpace(issuer) ||
                string.IsNullOrWhiteSpace(audience))
                throw new InvalidOperationException(
                    "Issuer ou Audience JWT não configurados."
                );

            var securityKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(chave)
            );

            var credentials = new SigningCredentials(
                securityKey,
                SecurityAlgorithms.HmacSha256
            );

            var claims = new[]
            {
                new Claim(
                    ClaimTypes.NameIdentifier,
                    usuario.IdUsuario.ToString()
                ),
                new Claim(ClaimTypes.Name, usuario.Nome),
                new Claim(ClaimTypes.Email, usuario.Email),
                new Claim(ClaimTypes.Role, usuario.TipoUsuario)
            };

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: DateTime.UtcNow.AddHours(2),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        // ATUALIZAR USUARIO (ADMINISTRACAO)
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Atualizar(
            int id,
            UsuarioAtualizarDTO dto)
        {
            var usuario = await _repository.BuscarPorIdAsync(id);

            if (usuario == null)
                return NotFound(new { mensagem = "Usuário não encontrado." });

            if (!string.Equals(
                usuario.Email,
                dto.Email,
                StringComparison.OrdinalIgnoreCase))
            {
                if (await _repository.EmailExisteAsync(dto.Email))
                {
                    return BadRequest(new
                    {
                        mensagem = "Este e-mail já está cadastrado."
                    });
                }
            }

            usuario.Nome = dto.Nome;
            usuario.Email = dto.Email;

            await _repository.AtualizarAsync(usuario);

            return NoContent();
        }

        // ATUALIZAR PERFIL DO USUARIO LOGADO
        [Authorize]
        [HttpPut("perfil")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> AtualizarPerfil(
            [FromForm] UsuarioPerfilDTO dto)
        {
            var idUsuarioClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier
            );

            if (!int.TryParse(idUsuarioClaim, out int idUsuario))
            {
                return Unauthorized(new
                {
                    mensagem = "Não foi possível identificar o usuário."
                });
            }

            var usuario = await _repository.BuscarPorIdAsync(idUsuario);

            if (usuario == null || !usuario.Ativo)
            {
                return NotFound(new
                {
                    mensagem = "Usuário não encontrado ou inativo."
                });
            }

            // VALIDAR EMAIL
            if (!string.Equals(
                usuario.Email,
                dto.Email,
                StringComparison.OrdinalIgnoreCase))
            {
                if (await _repository.EmailExisteAsync(dto.Email))
                {
                    return BadRequest(new
                    {
                        mensagem = "Este e-mail já está sendo utilizado."
                    });
                }
            }

            // VALIDAR SENHA
            bool informouNovaSenha =
                !string.IsNullOrWhiteSpace(dto.NovaSenha);

            bool informouConfirmacao =
                !string.IsNullOrWhiteSpace(dto.ConfirmarSenha);

            if (informouNovaSenha || informouConfirmacao)
            {
                if (!informouNovaSenha || !informouConfirmacao)
                {
                    return BadRequest(new
                    {
                        mensagem = "Informe e confirme a nova senha."
                    });
                }

                if (dto.NovaSenha != dto.ConfirmarSenha)
                {
                    return BadRequest(new
                    {
                        mensagem = "As senhas não coincidem."
                    });
                }

                if (dto.NovaSenha!.Length < 8)
                {
                    return BadRequest(new
                    {
                        mensagem = "A senha deve possuir pelo menos 8 caracteres."
                    });
                }

                usuario.Senha = _passwordHasher.HashPassword(
                    usuario,
                    dto.NovaSenha
                );
            }

            // VALIDAR E ENVIAR FOTO
            if (dto.Foto != null)
            {
                if (dto.Foto.Length == 0)
                {
                    return BadRequest(new
                    {
                        mensagem = "A imagem enviada está vazia."
                    });
                }

                const long tamanhoMaximo = 5 * 1024 * 1024;

                if (dto.Foto.Length > tamanhoMaximo)
                {
                    return BadRequest(new
                    {
                        mensagem = "A imagem deve possuir no máximo 5 MB."
                    });
                }

                var extensoesPermitidas = new[]
                {
                    ".jpg", ".jpeg", ".png", ".webp"
                };

                var extensao = Path.GetExtension(dto.Foto.FileName);

                if (!extensoesPermitidas.Contains(
                    extensao,
                    StringComparer.OrdinalIgnoreCase))
                {
                    return BadRequest(new
                    {
                        mensagem = "Formato de imagem não permitido."
                    });
                }

                var tiposPermitidos = new[]
                {
                    "image/jpeg",
                    "image/png",
                    "image/webp"
                };

                if (!tiposPermitidos.Contains(
                    dto.Foto.ContentType,
                    StringComparer.OrdinalIgnoreCase))
                {
                    return BadRequest(new
                    {
                        mensagem = "Envie uma imagem JPG, PNG ou WEBP."
                    });
                }

                usuario.UrlImagem =
                    await _cloudinaryRepository.UploadImagemAsync(dto.Foto);
            }

            // ATUALIZAR DADOS
            usuario.Nome = dto.Nome.Trim();
            usuario.Email = dto.Email.Trim();

            await _repository.AtualizarAsync(usuario);

            return Ok(new
            {
                mensagem = "Perfil atualizado com sucesso.",
                usuario = Mapear(usuario)
            });
        }

        // ALTERAR STATUS DO USUARIO
        [HttpPut("{id:int}/status")]
        public async Task<IActionResult> AlterarStatus(
            int id,
            UsuarioStatusDTO dto)
        {
            var usuario = await _repository.BuscarPorIdAsync(id);

            if (usuario == null)
                return NotFound(new { mensagem = "Usuário não encontrado." });

            usuario.Ativo = dto.Ativo;

            await _repository.AtualizarAsync(usuario);

            return NoContent();
        }

        // EXCLUIR USUARIO
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Excluir(int id)
        {
            var excluido = await _repository.ExcluirAsync(id);

            if (!excluido)
            {
                return NotFound(new
                {
                    mensagem = "Usuário não encontrado."
                });
            }

            return NoContent();
        }

        // BUSCAR PREFERENCIAS DO USUARIO
        [Authorize]
        [HttpGet("preferencias")]
        public async Task<IActionResult> BuscarPreferencias()
        {
            var idClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier
            );

            if (!int.TryParse(idClaim, out int idUsuario))
                return Unauthorized();

            var preferencias =
                await _repository.ListarPreferenciasAsync(idUsuario);

            return Ok(preferencias);
        }

        // SALVAR PREFERENCIAS DO USUARIO
        [Authorize]
        [HttpPost("preferencias")]
        public async Task<IActionResult> SalvarPreferencias(
            [FromBody] List<string> generos)
        {
            var idClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier
            );

            if (!int.TryParse(idClaim, out int idUsuario))
                return Unauthorized();

            await _repository.SalvarPreferenciasAsync(
                idUsuario,
                generos
            );

            return Ok(new
            {
                mensagem = "Preferências salvas com sucesso."
            });
        }

        // LOGOUT
        [HttpPost("logout")]
        public IActionResult Logout()
        {
            Response.Cookies.Delete("JSMusic.Auth", new CookieOptions
            {
                HttpOnly = true,
                Secure = !HttpContext.RequestServices
                    .GetRequiredService<IWebHostEnvironment>()
                    .IsDevelopment(),
                SameSite = SameSiteMode.Lax,
                Path = "/"
            });

            return Ok(new
            {
                mensagem = "Logout realizado com sucesso."
            });
        }
    }
}
