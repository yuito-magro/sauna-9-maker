// 「私を構成する9つのサウナ」URL共有。
// 共有シート（navigator.share）が使える端末ではそれを開き、
// 使えない／失敗した場合はクリップボードへのコピーに切り替える。
window.sauna9Share = {
    copyText: async function (text) {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return true;
            }
        } catch (e) {
            // 下のフォールバックへ
        }
        try {
            var textarea = document.createElement("textarea");
            textarea.value = text;
            textarea.setAttribute("readonly", "");
            textarea.style.position = "fixed";
            textarea.style.opacity = "0";
            document.body.appendChild(textarea);
            textarea.select();
            var ok = document.execCommand("copy");
            document.body.removeChild(textarea);
            return ok;
        } catch (e) {
            return false;
        }
    },

    // 戻り値: "shared"（共有シートで共有）/ "copied"（コピーに切替）/
    //         "cancelled"（利用者が共有シートを閉じた）/ "failed"
    share: async function (title, text, url) {
        if (navigator.share) {
            try {
                await navigator.share({ title: title, text: text, url: url });
                return "shared";
            } catch (e) {
                if (e && e.name === "AbortError") {
                    return "cancelled";
                }
                // 共有シートが使えなかった場合はコピーへ
            }
        }
        var copied = await window.sauna9Share.copyText(url);
        return copied ? "copied" : "failed";
    }
};
