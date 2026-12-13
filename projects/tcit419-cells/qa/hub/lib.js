// مساعد اختبار: يوجّه طلبات CDN إلى نسخ محلية
const L = '/home/user/work/libs/';
module.exports.route = async (ctx, extra = {}) => {
  await ctx.route(/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com|unpkg\.com/, r => {
    const u = r.request().url();
    for (const k in extra) if (u.includes(k)) return r.fulfill({ path: extra[k], contentType: 'application/javascript' });
    if (u.includes('three.js/r128/three.min.js')) return r.fulfill({ path: L + 'three128.min.js', contentType: 'application/javascript' });
    if (u.includes('three@0.128.0/examples/js/loaders/GLTFLoader.js')) return r.fulfill({ path: L + 'GLTFLoader128.js', contentType: 'application/javascript' });
    if (u.includes('qrcode-generator')) return r.fulfill({ path: L + 'qrcode.min.js', contentType: 'application/javascript' });
    if (u.includes('aframe')) return r.fulfill({ path: L + 'aframe150.min.js', contentType: 'application/javascript' });
    return r.abort();
  });
};
module.exports.args = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
