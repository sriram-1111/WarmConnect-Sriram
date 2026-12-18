import { publicSettings } from './settings.mjs';
let input = '';
for await (const chunk of process.stdin) input += chunk;
for (const [k, v] of Object.entries(publicSettings(JSON.parse(input))))
  console.log(k + '=' + v);
