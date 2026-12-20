// 「私を構成する9つのサウナ」PNG書き出し。
// 外部ライブラリを使わず、Canvasに直接描いてPNGのdata URLを返す。
// iPhone Safariではダウンロードが効かないことがあるため、
// 呼び出し側でプレビュー画像も表示し、長押し保存できるようにする。
window.sauna9Export = {
    createPng: function (payload) {
        var title = (payload && payload.title) || "私を構成する9つのサウナ";
        var nickname = (payload && payload.nickname) || "";
        var tiles = (payload && payload.tiles) || [];
        var theme = themePalette(payload && payload.theme);

        var W = 1200, H = 1440;
        var canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = H;
        var ctx = canvas.getContext("2d");

        var fontFamily = fontFamilyFor(payload && payload.font);

        // 背景
        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, W, H);

        // ヘッダー（タイトルと名前）
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = theme.accent;
        ctx.font = "700 30px " + fontFamily;
        ctx.fillText("S A U N A   9   M A K E R", W / 2, 72);

        ctx.fillStyle = theme.ink;
        var titleSize = fitFontSize(ctx, title, W - 160, 64, 700, fontFamily);
        ctx.font = "700 " + titleSize + "px " + fontFamily;
        ctx.fillText(title, W / 2, 140);

        if (nickname) {
            ctx.fillStyle = theme.muted;
            ctx.font = "400 36px " + fontFamily;
            ctx.fillText(nickname, W / 2, 202);
        }

        // 3x3グリッド
        var pad = 60, gap = 20;
        var tile = (W - pad * 2 - gap * 2) / 3; // 346.66...
        var gridTop = 250;

        for (var i = 0; i < 9; i++) {
            var col = i % 3, row = Math.floor(i / 3);
            var x = pad + col * (tile + gap);
            var y = gridTop + row * (tile + gap);
            var sauna = tiles[i];

            if (!sauna) {
                // 未選択タイル
                roundRect(ctx, x, y, tile, tile, 28);
                ctx.fillStyle = theme.emptyBg;
                ctx.fill();
                ctx.save();
                ctx.setLineDash([12, 10]);
                ctx.lineWidth = 4;
                ctx.strokeStyle = theme.emptyBorder;
                ctx.stroke();
                ctx.restore();
                ctx.fillStyle = theme.emptyInk;
                ctx.font = "400 34px " + fontFamily;
                ctx.fillText("未選択", x + tile / 2, y + tile / 2);
            } else {
                var colors = theme.tiles ? theme.tiles[i] : regionColors(sauna.region);
                var grad = ctx.createLinearGradient(x, y, x + tile, y + tile);
                grad.addColorStop(0, colors[0]);
                grad.addColorStop(1, colors[1]);
                roundRect(ctx, x, y, tile, tile, 28);
                ctx.fillStyle = grad;
                ctx.fill();

                // 施設名（中央、最大4行まで折り返し）
                ctx.fillStyle = theme.tileInk;
                var lines = wrapText(ctx, sauna.name, tile - 48, 44, 700, fontFamily, 4);
                var lineHeight = 56;
                var place = sauna.prefecture + (sauna.city ? "・" + sauna.city : "");
                var blockHeight = lines.length * lineHeight + 52;
                var startY = y + tile / 2 - blockHeight / 2 + lineHeight / 2;
                ctx.font = "700 44px " + fontFamily;
                for (var li = 0; li < lines.length; li++) {
                    ctx.fillText(lines[li], x + tile / 2, startY + li * lineHeight);
                }
                ctx.globalAlpha = 0.92;
                ctx.font = "400 32px " + fontFamily;
                ctx.fillText(place, x + tile / 2, startY + lines.length * lineHeight + 10);
                ctx.globalAlpha = 1;
            }

            // 「行った」「行きたい」バッジ（右上）
            if (sauna && sauna.mark) {
                ctx.font = "700 26px " + fontFamily;
                var markWidth = ctx.measureText(sauna.mark).width + 36;
                roundRect(ctx, x + tile - markWidth - 18, y + 16, markWidth, 44, 22);
                ctx.fillStyle = theme.badgeBg;
                ctx.fill();
                ctx.fillStyle = theme.badgeInk;
                ctx.fillText(sauna.mark, x + tile - markWidth / 2 - 18, y + 39);
            }

            // 番号
            ctx.textAlign = "left";
            ctx.globalAlpha = 0.8;
            ctx.fillStyle = sauna ? theme.tileInk : theme.emptyInk;
            ctx.font = "700 32px " + fontFamily;
            ctx.fillText(String(i + 1), x + 24, y + 36);
            ctx.globalAlpha = 1;
            ctx.textAlign = "center";
        }

        // フッター
        ctx.fillStyle = theme.muted;
        ctx.font = "400 28px " + fontFamily;
        ctx.fillText("#私を構成する9つのサウナ", W / 2, H - 56);

        return canvas.toDataURL("image/png");
    }
};


// テーマごとの色。standard は地方ごとの色（tiles が null）を使う。
// タイルの色は位置（0〜8）で決まるので、画面表示（CSS）とそろう。
function themePalette(theme) {
    switch (theme) {
        case "night":
            return {
                bg: "#0f172a", accent: "#7dd3fc", ink: "#f1f5f9", muted: "#94a3b8",
                emptyBg: "#1e293b", emptyBorder: "#334155", emptyInk: "#94a3b8",
                tileInk: "#ffffff", badgeBg: "rgba(255, 255, 255, 0.92)", badgeInk: "#1f2937",
                tiles: [
                    ["#1d4ed8", "#172554"], ["#0e7490", "#164e63"], ["#0369a1", "#082f49"],
                    ["#155e75", "#0f172a"], ["#2563eb", "#1e3a8a"], ["#0891b2", "#155e75"],
                    ["#1e40af", "#111827"], ["#0f766e", "#042f2e"], ["#334155", "#0f172a"]
                ]
            };
        case "forest":
            return {
                bg: "#f2f5ec", accent: "#3f6212", ink: "#1f2937", muted: "#6b7280",
                emptyBg: "#e7edd9", emptyBorder: "#cbd5b5", emptyInk: "#7c8a5f",
                tileInk: "#ffffff", badgeBg: "rgba(255, 255, 255, 0.92)", badgeInk: "#1f2937",
                tiles: [
                    ["#4d7c0f", "#365314"], ["#15803d", "#14532d"], ["#65a30d", "#3f6212"],
                    ["#0f766e", "#134e4a"], ["#166534", "#052e16"], ["#84cc16", "#4d7c0f"],
                    ["#92400e", "#451a03"], ["#3f6212", "#1a2e05"], ["#15803d", "#365314"]
                ]
            };
        case "retro":
            return {
                bg: "#fdf6e3", accent: "#b45309", ink: "#43302b", muted: "#8a6d5c",
                emptyBg: "#f7ecd2", emptyBorder: "#e3d0a8", emptyInk: "#a68a64",
                tileInk: "#43302b", badgeBg: "rgba(67, 48, 43, 0.88)", badgeInk: "#fff7ed",
                tiles: [
                    ["#fde68a", "#f59e0b"], ["#99f6e4", "#2dd4bf"], ["#fecaca", "#f87171"],
                    ["#bfdbfe", "#60a5fa"], ["#fef3c7", "#fbbf24"], ["#bbf7d0", "#4ade80"],
                    ["#fed7aa", "#fb923c"], ["#e0e7ff", "#a5b4fc"], ["#fbcfe8", "#f472b6"]
                ]
            };
        default:
            return {
                bg: "#f6f3ec", accent: "#0f766e", ink: "#1f2937", muted: "#6b7280",
                emptyBg: "#efe9db", emptyBorder: "#d8cfba", emptyInk: "#9a917e",
                tileInk: "#ffffff", badgeBg: "rgba(255, 255, 255, 0.92)", badgeInk: "#1f2937",
                tiles: null
            };
    }
}

// フォントは外部から読み込まず、端末にある書体だけを使う。
function fontFamilyFor(font) {
    switch (font) {
        case "round":
            return '"Hiragino Maru Gothic ProN", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", "Noto Sans JP", sans-serif';
        case "mincho":
            return '"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", serif';
        default:
            return '"Hiragino Kaku Gothic ProN", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    }
}

function regionColors(region) {
    switch (region) {
        case "北海道": return ["#2563eb", "#1e40af"];
        case "東北": return ["#0891b2", "#155e75"];
        case "関東": return ["#0f766e", "#134e4a"];
        case "中部": return ["#65a30d", "#3f6212"];
        case "近畿": return ["#d97706", "#92400e"];
        case "中国": return ["#dc2626", "#7f1d1d"];
        case "四国": return ["#db2777", "#831843"];
        default: return ["#7c3aed", "#4c1d95"]; // 九州・沖縄
    }
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

// 1行に収まるフォントサイズまで小さくする
function fitFontSize(ctx, text, maxWidth, startSize, weight, fontFamily) {
    var size = startSize;
    while (size > 28) {
        ctx.font = weight + " " + size + "px " + fontFamily;
        if (ctx.measureText(text).width <= maxWidth) break;
        size -= 4;
    }
    return size;
}

// 日本語は単語区切りがないので、文字単位で折り返す
function wrapText(ctx, text, maxWidth, size, weight, fontFamily, maxLines) {
    ctx.font = weight + " " + size + "px " + fontFamily;
    var lines = [];
    var current = "";
    for (var i = 0; i < text.length; i++) {
        var ch = text[i];
        if (current && ctx.measureText(current + ch).width > maxWidth) {
            lines.push(current);
            current = ch;
            if (lines.length === maxLines) break;
        } else {
            current += ch;
        }
    }
    if (lines.length < maxLines && current) {
        lines.push(current);
    } else if (lines.length === maxLines) {
        // はみ出した分は最後の行を「…」で締める
        var last = lines[maxLines - 1];
        while (last.length > 1 && ctx.measureText(last + "…").width > maxWidth) {
            last = last.slice(0, -1);
        }
        lines[maxLines - 1] = last + "…";
    }
    return lines.length ? lines : [text];
}
