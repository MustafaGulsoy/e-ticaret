using Microsoft.EntityFrameworkCore;
using TrendyolClone.Application.DTOs.Profile;
using TrendyolClone.Application.Interfaces;
using TrendyolClone.Domain.Entities;

namespace TrendyolClone.Application.Services;

public class ProfileService(IAppDbContext context)
{
    public async Task<ProfileDto?> GetProfileAsync(Guid userId)
    {
        var user = await context.Users
            .Include(u => u.Measurement)
            .Include(u => u.Settings)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user is null) return null;

        var m = user.Measurement;
        var measurement = m is null ? null : new MeasurementDto(
            m.Height, m.Weight, m.BodyType,
            m.ChestCircumference, m.WaistCircumference, m.HipCircumference,
            m.ShoulderWidth, m.ArmLength, m.LegLength, m.InseamLength, m.NeckCircumference);

        var settings = user.Settings is null
            ? null
            : new SettingsDto(user.Settings.GeminiApiKey, user.Settings.GeminiModel);

        return new ProfileDto(user.Username, measurement, settings);
    }

    public async Task UpdateMeasurementsAsync(Guid userId, UpdateMeasurementsDto dto)
    {
        var m = await context.UserMeasurements.FindAsync(userId);
        if (m is null)
        {
            m = new UserMeasurement { UserId = userId };
            context.UserMeasurements.Add(m);
        }

        m.Height = dto.Height; m.Weight = dto.Weight; m.BodyType = dto.BodyType;
        m.ChestCircumference = dto.ChestCircumference; m.WaistCircumference = dto.WaistCircumference;
        m.HipCircumference = dto.HipCircumference; m.ShoulderWidth = dto.ShoulderWidth;
        m.ArmLength = dto.ArmLength; m.LegLength = dto.LegLength;
        m.InseamLength = dto.InseamLength; m.NeckCircumference = dto.NeckCircumference;

        await context.SaveChangesAsync();
    }

    public async Task UpdateSettingsAsync(Guid userId, UpdateSettingsDto dto)
    {
        var s = await context.UserSettings.FindAsync(userId);
        if (s is null)
        {
            s = new UserSettings { UserId = userId };
            context.UserSettings.Add(s);
        }

        s.GeminiApiKey = dto.GeminiApiKey;
        s.GeminiModel = dto.GeminiModel;
        await context.SaveChangesAsync();
    }
}
