// 公開時用のservice worker（Blazor WebAssemblyのPWA方式）。
// publish時に生成される service-worker-assets.js の一覧をもとに、
// アプリのファイル一式をキャッシュしてオフラインでも開けるようにする。
// パスはすべて相対パスなので、GitHub Pagesのサブパス（/sauna-9-maker/）でも動く。
self.importScripts('./service-worker-assets.js');
self.addEventListener('install', event => event.waitUntil(onInstall(event)));
self.addEventListener('activate', event => event.waitUntil(onActivate(event)));
self.addEventListener('fetch', event => event.respondWith(onFetch(event)));

const cacheNamePrefix = 'sauna9maker-cache-';
const cacheName = `${cacheNamePrefix}${self.assetsManifest.version}`;
const offlineAssetsInclude = [/\.dll$/, /\.pdb$/, /\.wasm/, /\.html/, /\.js$/, /\.json$/, /\.css$/, /\.woff$/, /\.png$/, /\.jpe?g$/, /\.gif$/, /\.ico$/, /\.blat$/, /\.dat$/];
const offlineAssetsExclude = [/^service-worker\.js$/];

// Blazorが使うファイルだけをキャッシュ対象にする（manifestやアイコンも含む）
const assets = self.assetsManifest.assets
    .filter(asset => offlineAssetsInclude.some(pattern => pattern.test(asset.url)))
    .filter(asset => !offlineAssetsExclude.some(pattern => pattern.test(asset.url)));

async function onInstall(event) {
    console.info('Service worker: Install');

    // integrity（ハッシュ照合）は付けない。GitHub Pages公開時に
    // ワークフローが index.html の base href を書き換えるため、
    // publish時点のハッシュと一致せずインストールに失敗してしまう
    const cache = await caches.open(cacheName);
    const requests = assets.map(asset => new Request(asset.url, { cache: 'no-cache' }));
    await cache.addAll(requests);

    // 新しいバージョンを待たずに有効化する（次に開いたときから新版になる）
    await self.skipWaiting();
}

async function onActivate(event) {
    console.info('Service worker: Activate');

    // 古いバージョンのキャッシュを消す
    const cacheKeys = await caches.keys();
    await Promise.all(cacheKeys
        .filter(key => key.startsWith(cacheNamePrefix) && key !== cacheName)
        .map(key => caches.delete(key)));

    await self.clients.claim();
}

async function onFetch(event) {
    let cachedResponse = null;
    if (event.request.method === 'GET') {
        // ページ遷移（共有URLの ?d=... を含む）は index.html を返し、
        // URLの内容はBlazor側が location から読み取る
        const shouldServeIndexHtml = event.request.mode === 'navigate';
        const request = shouldServeIndexHtml ? 'index.html' : event.request;
        const cache = await caches.open(cacheName);
        cachedResponse = await cache.match(request);
    }

    return cachedResponse || fetch(event.request);
}
