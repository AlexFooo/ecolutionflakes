// Dev server for one language:  npm run dev           (ru)
//                                npm run dev -- en     (en, de, es, zh)
import { execSync } from 'node:child_process';

const lang = process.argv[2] || 'ru';
console.log(`Dev server for "${lang}" → http://localhost:3000`);
execSync('npx next dev', { stdio: 'inherit', env: { ...process.env, NEXT_PUBLIC_SITE_LOCALE: lang } });
