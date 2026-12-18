import {describe,it,expect} from 'vitest';
import {validateServerEnvironment,trustedClientIp} from '../../src/lib/server-config';
import {applicationOrigin} from '../../src/lib/auth-links';
const env={NEXT_PUBLIC_SUPABASE_URL:'https://test.supabase.co',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test',SUPABASE_SECRET_KEY:'sb_secret_test',APP_URL:'http://localhost:3000',EMAIL_HOST:'smtp.example.com',EMAIL_PORT:'587',EMAIL_USER:'test',EMAIL_PASS:'test',EMAIL_FROM:'Test <test@example.com>'};
describe('runtime configuration and proxy trust',()=>{
 const hosted={...env,APP_URL:undefined,VERCEL:'1',VERCEL_ENV:'production',VERCEL_PROJECT_PRODUCTION_URL:'portal.vercel.app',VERCEL_URL:'build-123.vercel.app'};
 it('uses the production domain or the isolated preview URL on Vercel',()=>{
   expect(applicationOrigin(hosted)).toBe('https://portal.vercel.app');
   expect(applicationOrigin({...hosted,VERCEL_ENV:'preview'})).toBe('https://build-123.vercel.app');
   expect(applicationOrigin({...hosted,APP_URL:'https://kampus.example'})).toBe('https://kampus.example');
   expect(()=>validateServerEnvironment(hosted)).not.toThrow();
 });
 it('rejects localhost and missing or malformed deployment domains on Vercel',()=>{
   for(const APP_URL of ['http://localhost:3000','https://127.0.0.1','https://localhost.','https://127.0.0.2','https://[::1]','https://portal.example/path'])
     expect(()=>validateServerEnvironment({...hosted,APP_URL})).toThrow();
   for(const domain of [undefined,'portal.example/path','user@example.com'])
     expect(()=>validateServerEnvironment({...hosted,VERCEL_PROJECT_PRODUCTION_URL:domain})).toThrow();
 });
 it('uses a single platform IP on Vercel and never falls back to a shared local quota',()=>{
   const h=new Headers({'x-vercel-forwarded-for':'192.0.2.5','x-forwarded-for':'192.0.2.99'});
   expect(trustedClientIp(h,hosted)).toBe('192.0.2.5');
   for(const v of ['', '192.0.2.5, 192.0.2.6'])expect(()=>trustedClientIp(new Headers({'x-vercel-forwarded-for':v}),hosted)).toThrow();
 });
 it('does not require CLI database access or make network requests',()=>expect(()=>validateServerEnvironment(env)).not.toThrow());
 it('rejects every missing server value and privileged key confusion',()=>{for(const key of ['APP_URL','EMAIL_HOST','EMAIL_PORT','EMAIL_USER','EMAIL_PASS','EMAIL_FROM','SUPABASE_SECRET_KEY'])expect(()=>validateServerEnvironment({...env,[key]:''})).toThrow();expect(()=>validateServerEnvironment({...env,SUPABASE_SECRET_KEY:'sb_publishable_test'})).toThrow();});
 it('rejects invalid ports, origins and remote deployment without trusted proxy',()=>{for(const v of ['0','65536','abc','1.5'])expect(()=>validateServerEnvironment({...env,EMAIL_PORT:v})).toThrow();for(const v of ['http://remote.example','https://remote.example/path','https://remote.example'])expect(()=>validateServerEnvironment({...env,APP_URL:v})).toThrow();expect(()=>validateServerEnvironment({...env,APP_URL:'https://remote.example',TRUSTED_IP_HEADER:'x-real-ip'})).not.toThrow();});
 it('ignores arbitrary forwarding by default and rejects missing/chained trusted IP',()=>{const h=new Headers({'x-forwarded-for':'attacker','x-real-ip':'192.0.2.3'});expect(trustedClientIp(h,env)).toBe('local');expect(trustedClientIp(h,{...env,TRUSTED_IP_HEADER:'x-real-ip'})).toBe('192.0.2.3');for(const value of ['','attacker','192.0.2.3,192.0.2.4'])expect(()=>trustedClientIp(new Headers({'x-real-ip':value}),{...env,TRUSTED_IP_HEADER:'x-real-ip'})).toThrow();});
});
