using TrendyolClone.Domain.Enums;
namespace TrendyolClone.Application.DTOs.Profile;

public record UpdateMeasurementsDto(
    int Height, int Weight, BodyType BodyType,
    int ChestCircumference, int WaistCircumference, int HipCircumference,
    int ShoulderWidth, int ArmLength, int LegLength,
    int InseamLength, int NeckCircumference);
