export function applicationOrigin(env: Record<string,string|undefined>) {
  const vercel=env.VERCEL==='1';
  const domain=env.VERCEL_ENV==='production'?env.VERCEL_PROJECT_PRODUCTION_URL:env.VERCEL_URL;
  if(vercel && !env.APP_URL && !domain)throw new Error('Domain Vercel belum tersedia. Periksa variabel sistem atau APP_URL.');
  const url=new URL(env.APP_URL || (vercel ? `https://${domain}` : 'http://localhost:3000'));
  const local=['localhost','127.0.0.1'].includes(url.hostname);
  const host=url.hostname.replace(/\.$/,'');
  if(vercel && (!host.includes('.') || host.endsWith('.localhost') || /^127\.\d+\.\d+\.\d+$/.test(host) ||
    url.pathname!=='/' || url.search || url.hash))throw new Error('APP_URL Vercel harus berupa origin HTTPS publik.');
  if(url.username || url.password || (url.protocol!=='https:' && !(local && url.protocol==='http:'))) throw new Error('APP_URL harus origin aplikasi HTTPS atau localhost.');
  return url.origin;
}
export function roleHome(role: string) {
  return role==='admin'?'/admin/dashboard':role==='tim_it'?'/it/dashboard':'/lapor/dashboard';
}
export function safeAuthNext(value: string | null) {
  return value==='/auth/set-password'?value:'/lapor/dashboard';
}
