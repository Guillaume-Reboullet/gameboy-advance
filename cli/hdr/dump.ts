import { readFileSync } from 'node:fs';

import {
  readText,
  calculateHeaderChecksum,
  formatHexBuffer,
  formatHexWithSuffix,
  formatHexWithoutPrefix,
  formatHexDump,
  isValidARMBranch,
  calculateBranchTarget,
  isValidNintendoLogo,
  getGameCodeDate,
  getGameCodeLanguage,
  getDeveloperName,
  isReservedValid,
} from '../utils.ts';

import {
  HEADER_SIZE,
  TITLE_START,
  TITLE_END,
  GAME_CODE_START, 
  GAME_CODE_END, 
  MAKER_CODE_START, 
  MAKER_CODE_END
} from '../constant.ts';

/**
 * Reads and displays the identifying fields from a GBA cartridge header.
 *
 * @param filePath path to the GBA ROM file
 * @throws if the file cannot be read or is smaller than the cartridge header
 */
export function dumpHeader(filePath: string): void {
  const rom = readFileSync(filePath);

  if (rom.length < HEADER_SIZE) {
    throw new Error(`"${filePath}" is too small to contain a GBA header`);
  }

  const fileName = filePath.split('/').pop() || filePath;

  const title = readText(rom, TITLE_START, TITLE_END);
  const gameCode = readText(rom, GAME_CODE_START, GAME_CODE_END);
  const makerCode = readText(rom, MAKER_CODE_START, MAKER_CODE_END);

  const entryPoint = rom.subarray(0x00, 0x04);
  const fixedValue = rom[0xb2];
  const unitCode = rom[0xb3];
  const deviceType = rom[0xb4];
  const reserved1 = rom.subarray(0xb5, 0xbc);
  const version = rom[0xbc];
  const complement = rom[0xbd];
  const reserved2 = rom.subarray(0xbe, 0xc0);

  const checksum = calculateHeaderChecksum(rom);
  const checksumValid = checksum === complement;

  console.log(`${fileName}:`);
  console.log('├── entry');
  console.log(`│   ├── valid: ${isValidARMBranch(entryPoint) ? 'valid' : 'invalid'}`);
  console.log(`│   ├── raw: ${formatHexBuffer(entryPoint)}`);
  console.log(`│   └── opcode: b ${calculateBranchTarget(entryPoint)}`);
  console.log('├── nintendo logo:');
  console.log(`│   ├── status: ${isValidNintendoLogo(rom) ? 'valid' : 'invalid'}`);
  console.log(`│   └── debugging: ${(deviceType & 0x80) ? 'enabled' : 'disabled'}`);
  console.log(`├── game title: ${title || '(untitled)'}`);
  console.log('├── game code:');
  console.log(`│   ├── code: ${gameCode || '(unknown)'}`);
  console.log(`│   ├── date: ${getGameCodeDate(gameCode)}`);
  console.log(`│   └── language: ${getGameCodeLanguage(gameCode)}`);
  console.log('├── marker code:');
  console.log(`│   ├── id: ${makerCode || '(unknown)'}`);
  console.log(`│   └── developer: ${getDeveloperName(makerCode)}`);
  console.log(`├── fixed value: ${fixedValue === 0x96 ? 'valid' : 'invalid'} (${formatHexWithSuffix(fixedValue)})`);
  console.log(`├── unit code: ${formatHexWithoutPrefix(unitCode)}`);
  console.log(`├── device type: ${formatHexWithSuffix(deviceType)}`);
  console.log(`├── reserved: ${isReservedValid(reserved1) && isReservedValid(reserved2) ? 'valid' : 'invalid'}`);
  console.log(`├── software_ver: ${formatHexWithSuffix(version)}`);
  console.log('├── checksum:');
  console.log(`    ├── valid: ${checksumValid ? 'valid' : 'invalid'}`);
  console.log(`    ├── rom: ${formatHexWithoutPrefix(complement)}`);
  console.log(`    └── our: ${formatHexWithoutPrefix(checksum)}`);
}