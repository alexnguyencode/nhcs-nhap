// Lưu trang để mở được khi không có mạng. Sửa trang thì tăng số phiên bản.
var BAN = 'nhcs-nhap-v1';
var TEP = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(BAN).then(function (c) { return c.addAll(TEP); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (x) { return x !== BAN; }).map(function (x) { return caches.delete(x); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  // Có mạng thì lấy bản mới và cập nhật bộ nhớ; mất mạng thì dùng bản đã lưu
  e.respondWith(fetch(e.request).then(function (r) {
    var b = r.clone(); caches.open(BAN).then(function (c) { c.put(e.request, b); }); return r;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); });
  }));
});
