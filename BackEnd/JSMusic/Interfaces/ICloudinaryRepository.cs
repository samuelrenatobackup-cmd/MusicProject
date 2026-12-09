using Microsoft.AspNetCore.Http;
using JSMusic.Models;

namespace JSMusic.Interfaces
{
    public interface ICloudinaryRepository
    {
        Task<string> UploadAudioAsync(IFormFile audio);
    }
}