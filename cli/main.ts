import { Command } from 'commander';
import { dumpHeader } from './hdr/dump.ts';
import { generateHeader } from './hdr/gen.ts';

const program = new Command();

// CLI ENTRYPOINT
program
  .name('cartridge')
  .description('  Cartridge SDK CLI entry')
  .usage('[OPTIONS] COMMAND [ARGS]...')
  .helpCommand(false)
  .helpOption('--help', 'Show this message and exit.');

// CLI COMMAND "hdr"
const hdr = program
  .command('hdr')
  .description('Cartridge header interface')
  .helpCommand(false)
  .helpOption('--help', 'Show this message and exit.');

// CLI CHILD COMMAND "dump", parent "hdr"
hdr.command('dump')
  .description('  dump / display cartridge header information')
  .usage('[OPTIONS] [GBA_FILES]...')
  .argument('[gba-files...]')
  .helpOption('--help', 'Show this message and exit.')
  .action((files: string[], cmd: Command) => {
    if (files.length === 0) {
      cmd.error('Error: at least one GBA file is required.');
    }

    for (const file of files) {
      try {
        dumpHeader(file);
      } catch (error) {
        cmd.error(`Error: ${String(error)}`);
      }
    }
  });

// CLI CHILD COMMAND "gen", parent "hdr"
hdr.command('gen')
  .description('  header generation')
  .usage('[OPTIONS]')
  .requiredOption('-b, --binary <FILE>', 'Input binary file')
  .requiredOption('-o, --output <FILE>', 'Output filename')
  .option('-n, --name <TEXT>', 'Internal cartridge name (default: filename)')
  .helpOption('--help', 'Show this message and exit.')
  .allowExcessArguments(false)
  .showHelpAfterError('Run "hdr gen --help" for usage.')
  .action((options : {binary: string, output: string, name?: string}, cmd: Command)=> {
    try {
      generateHeader(options);
    } catch (error) {
      cmd.error(`Error: ${String(error)}`);
    }
  });

program.parse();