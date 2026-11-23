using Microsoft.AspNetCore.Http;

namespace JSMusic.Interfaces
{
    public interface ICloudinaryRepository
    {
        Task<string> UploadImagemAsync(IFormFile imagem);
        Task<string> UploadAudioAsync(IFormFile audio);
    }
}