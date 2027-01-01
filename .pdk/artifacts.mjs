import { cleanup, recoverRun, runCommand } from './runtime/artifacts.mjs';

const args = process.argv.slice(2);
const action = args.shift();
try {
  if (action === 'cleanup') {
    if (args.some(a => !['--apply', '--dry-run'].includes(a)) || (args.includes('--apply') && args.includes('--dry-run'))) throw new Error('cleanup [--apply | --dry-run]');
    console.log(JSON.stringify(await cleanup(process.cwd(), { apply: args.includes('--apply') }), null, 2));
  } else if (action === 'recover') {
    const id = args.shift();
    if (args.some(a => !['--apply', '--dry-run'].includes(a)) || (args.includes('--apply') && args.includes('--dry-run'))) throw new Error('recover RUN_ID [--apply | --dry-run]');
    console.log(JSON.stringify(await recoverRun(process.cwd(), id, { apply: args.includes('--apply') }), null, 2));
  } else if (action === 'run') {
    const bucket = args.shift();
    if (args.shift() !== '--') throw new Error('run BUCKET -- EXECUTABLE [ARGS]');
    const result = await runCommand(process.cwd(), bucket, args.shift(), args);
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.code;
  } else throw new Error('Perintah: cleanup [--apply], recover RUN_ID [--apply], run BUCKET -- EXECUTABLE [ARGS]');
} catch (error) { console.error(`PDK: ${error.message}`); process.exitCode = 1; }
