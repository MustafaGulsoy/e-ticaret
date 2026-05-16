using TrendyolClone.Domain.Enums;

namespace TrendyolClone.Domain.Entities;

public class UserMeasurement
{
    public Guid UserId { get; set; }
    public int Height { get; set; }
    public int Weight { get; set; }
    public BodyType BodyType { get; set; }
    public int ChestCircumference { get; set; }
    public int WaistCircumference { get; set; }
    public int HipCircumference { get; set; }
    public int ShoulderWidth { get; set; }
    public int ArmLength { get; set; }
    public int LegLength { get; set; }
    public int InseamLength { get; set; }
    public int NeckCircumference { get; set; }
    public User User { get; set; } = null!;
}
