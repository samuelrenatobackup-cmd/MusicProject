using Microsoft.EntityFrameworkCore;
using JSMusic.Data;
using JSMusic.Interfaces;
using JSMusic.Models;

namespace JSMusic.Repositories;

public class UsuarioSeguidorRepository : IUsuarioSeguidorRepository
{
    private readonly AppDbContext _context;

    public UsuarioSeguidorRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<bool> SeguirAsync(int idUsuario, int idSeguidor)
    {
        if (idUsuario == idSeguidor)
            return false;

        var existe = await _context.UsuarioSeguidors
            .AnyAsync(u => u.IdUsuario == idUsuario &&
                            u.IdSeguidor == idSeguidor);

        if (existe)
            return false;

        var seguimento = new UsuarioSeguidor
        {
            IdUsuario = idUsuario,
            IdSeguidor = idSeguidor,
            DataSeguimento = DateTime.Now
        };

        _context.UsuarioSeguidors.Add(seguimento);

        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<bool> DeixarDeSeguirAsync(int idUsuario, int idSeguidor)
    {
        var seguimento = await _context.UsuarioSeguidors
            .FirstOrDefaultAsync(u => u.IdUsuario == idUsuario &&
                                      u.IdSeguidor == idSeguidor);

        if (seguimento == null)
            return false;

        _context.UsuarioSeguidors.Remove(seguimento);

        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<List<UsuarioSeguidor>> ListarSeguidoresAsync(int idUsuario)
    {
        return await _context.UsuarioSeguidors
            .Where(u => u.IdUsuario == idUsuario)
            .Include(u => u.IdSeguidorNavigation)
            .ToListAsync();
    }

    public async Task<List<UsuarioSeguidor>> ListarSeguindoAsync(int idUsuario)
    {
        return await _context.UsuarioSeguidors
            .Where(u => u.IdSeguidor == idUsuario)
            .Include(u => u.IdUsuarioNavigation)
            .ToListAsync();
    }

    public async Task<bool> VerificarSeguimentoAsync(int idUsuario, int idSeguidor)
    {
        return await _context.UsuarioSeguidors
            .AnyAsync(u => u.IdUsuario == idUsuario &&
                            u.IdSeguidor == idSeguidor);
    }

    public async Task<int> ContarSeguidoresAsync(int idUsuario)
    {
        return await _context.UsuarioSeguidors
            .CountAsync(u => u.IdUsuario == idUsuario);
    }

    public async Task<int> ContarSeguindoAsync(int idUsuario)
    {
        return await _context.UsuarioSeguidors
            .CountAsync(u => u.IdSeguidor == idUsuario);
    }
}