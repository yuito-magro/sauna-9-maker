namespace Sauna9Maker.Models;

/// <summary>サウナ施設1件。初期リスト（JSON）と自由追加の両方で使う。</summary>
public sealed class Sauna
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Prefecture { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Region { get; set; } = string.Empty;

    /// <summary>利用者が自由追加した施設かどうか（初期リストは false）。</summary>
    public bool IsCustom { get; set; }
}
