import type { NextConfig } from 'next';
import { validatePublicEnvironment } from './src/lib/config';
import {validateServerEnvironment} from './src/lib/server-config';
import {PHASE_DEVELOPMENT_SERVER,PHASE_PRODUCTION_SERVER} from 'next/constants';
const config: NextConfig = {
  poweredByHeader: false,
  logging: { incomingRequests: false, browserToTerminal: false },
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
};
export default function nextConfig(phase:string) {
  validatePublicEnvironment(process.env);
  if(process.env.VERCEL==='1'||[PHASE_DEVELOPMENT_SERVER,PHASE_PRODUCTION_SERVER].includes(phase))validateServerEnvironment(process.env);
  return config;
}
