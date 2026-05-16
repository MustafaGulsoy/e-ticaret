using TrendyolClone.Domain.Enums;
namespace TrendyolClone.Application.DTOs.Profile;

public record MeasurementDto(
    int Height, int Weight, BodyType BodyType,
    int ChestCircumference, int WaistCircumference, int HipCircumference,
    int ShoulderWidth, int ArmLength, int LegLength,
    int InseamLength, int NeckCircumference);

public record SettingsDto(string GeminiApiKey, string GeminiModel);
public record ProfileDto(string Username, MeasurementDto? Measurement, SettingsDto? Settings);
