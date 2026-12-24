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

    /// <summary>
    /// 好み診断用の特徴タグ（例: 熱め、ロウリュ、外気浴、スーパー銭湯）。
    /// 公式サイト等の公開情報で確認できた特徴だけを付ける。未確認の施設は空。
    /// 自由追加・共有URL・localStorageでは使わないため、既存データには影響しない。
    /// </summary>
    public List<string> Tags { get; set; } = new();

    /// <summary>
    /// 営業形態の注記（例: 男性専用、貸切、水着着用、予約制）。
    /// 公式サイト等の公開情報で確認できたものだけを付ける。未確認の施設は空で、
    /// 注記がないことは「制限がない」ことを意味しない。
    /// 候補リストと好み診断の結果にだけ表示し、グリッド・PNG・共有URL・
    /// localStorageには含めないため、既存データには影響しない。
    /// </summary>
    public List<string> Notes { get; set; } = new();
}
