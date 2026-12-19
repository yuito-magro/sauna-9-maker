// 開発中（dotnet run）用のservice worker。
// キャッシュせず、常にネットワークから取得する。
// 公開時は service-worker.published.js がこのファイルの代わりに使われる。
self.addEventListener('fetch', () => { });
