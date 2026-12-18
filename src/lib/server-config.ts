import {isIP} from 'node:net';
import {validatePublicEnvironment} from './config';
import {applicationOrigin} from './auth-links';
type Environment=Record<string,string|undefined>;
function clientIpHeader(env:Environment) {
 return env.VERCEL==='1'?'x-vercel-forwarded-for':env.TRUSTED_IP_HEADER;
}
export function validateServerEnvironment(env:Environment) {
 const config=validatePublicEnvironment(env);if(config.mode==='demo')return;
 if(env.VERCEL!=='1'&&!env.APP_URL?.trim())throw new Error('Konfigurasi server wajib: APP_URL');
 for(const key of ['EMAIL_HOST','EMAIL_PORT','EMAIL_USER','EMAIL_PASS','EMAIL_FROM'])if(!env[key]?.trim())throw new Error('Konfigurasi server wajib: '+key);
 const key=env.SUPABASE_SECRET_KEY||env.SUPABASE_SERVICE_ROLE_KEY;
 if(!key)throw new Error('Kunci administratif Supabase wajib pada server.');
 if(!key.startsWith('sb_secret_')){
  try{const payload=JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString());if(payload.role!=='service_role')throw new Error();}
  catch{throw new Error('Kunci server harus secret atau service_role key.');}
 }
 const origin=applicationOrigin(env);
 const url=new URL(env.APP_URL || origin);
 if(url.pathname!=='/'||url.search||url.hash)throw new Error('APP_URL harus origin tanpa path, query atau fragment.');
 const port=Number(env.EMAIL_PORT);if(!Number.isInteger(port)||port<1||port>65535)throw new Error('EMAIL_PORT harus 1 sampai 65535.');
 const header=clientIpHeader(env);
 if(header&&!/^[a-z][a-z0-9-]{0,63}$/.test(header))throw new Error('TRUSTED_IP_HEADER tidak valid.');
 if(!['localhost','127.0.0.1'].includes(url.hostname)&&!header)throw new Error('TRUSTED_IP_HEADER wajib untuk deployment; proxy harus menimpa header ini dan menutup akses langsung.');
}
export function trustedClientIp(headers:Pick<Headers,'get'>,env:Environment) {
 const header=clientIpHeader(env);
 if(!header)return 'local';
 const value=headers.get(header)?.trim();
 // A trusted proxy supplies one IP, not a user-controlled forwarding chain.
 if(!value||!isIP(value))throw new Error('Alamat IP dari proxy tepercaya tidak tersedia.');
 return value.toLowerCase();
}
