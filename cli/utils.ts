import { NINTENDO_LOGO, CODE_TYPES, LANGUAGES, DEVELOPERS } from './constant.ts';

/**
 * Reads a fixed-width ASCII field from a GBA ROM header.
*
* Null-byte padding and surrounding whitespace are removed from the result.
*
* @param buffer ROM contents
* @param start starting byte offset, inclusive
* @param end ending byte offset, exclusive
* @returns decoded header field
*/
export const readText = (buffer: Buffer, start: number, end: number): string =>
  buffer.subarray(start, end).toString('ascii').replace(/\0+$/, '').trim();

/**
 * Calculates the complement checksum for the GBA cartridge header.
*
* The checksum is calculated by subtracting bytes `0xA0` through `0xBC`
* from zero, subtracting `0x19`, and keeping the lowest eight bits.
*
* @param buffer ROM contents
* @returns expected header complement byte
*/
export const calculateHeaderChecksum = (buffer: Buffer): number => {
  let checksum = 0;
  
  for (let offset = 0xa0; offset <= 0xbc; offset++) {
    checksum -= buffer[offset];
  }
  
  return (checksum - 0x19) & 0xff;
};

/**
 * Formats a number as lowercase hex without 0x prefix.
*/
export const formatHexWithoutPrefix = (value: number): string =>
  value.toString(16).toLowerCase().padStart(2, '0');

/**
 * Formats a number as lowercase hex with 'h' suffix.
 */
export const formatHexWithSuffix = (value: number): string =>
  `${value.toString(16).toLowerCase().padStart(2, '0')}h`;

/**
 * Formats a buffer as a hexadecimal value in ARM instruction format.
 * Reads as little-endian 32-bit and displays as instruction.
 */
export const formatHexBuffer = (buffer: Buffer): string => {
  const value = buffer.readUInt32LE(0);
  return `0x${value.toString(16).toLowerCase().padStart(8, '0')}`;
};

/**
 * Formats binary data as spaced hexadecimal bytes, with 16 bytes per line.
 */
export const formatHexDump = (buffer: Buffer, bytesPerLine: number = 16): string => {
  const bytes = buffer.toString('hex').match(/.{2}/g) ?? [];

  return Array.from(
    { length: Math.ceil(bytes.length / bytesPerLine) },
    (_, line) => bytes
      .slice(line * bytesPerLine, (line + 1) * bytesPerLine)
      .join(' ')
  ).join('\n');
};

/**
 * Checks if the entry point is a valid ARM branch instruction.
 * ARM B instruction should have opcode 0xA in bits 27-24.
 */
export const isValidARMBranch = (buffer: Buffer): boolean => {
  if (buffer.length !== 4) return false;
  const instruction = buffer.readUInt32LE(0);
  return (instruction & 0x0f000000) === 0x0a000000;
};

/**
 * Calculates the branch target offset from an ARM B instruction buffer.
 * ARM B instruction: bits 23-0 contain signed offset in words.
 * PC-relative: target = PC + 8 + (offset << 2)
 */
export const calculateBranchTarget = (buffer: Buffer): string => {
  if (buffer.length !== 4) return '0x0';
  const instruction = buffer.readUInt32LE(0);

  // Extract 24-bit signed offset
  const offset = instruction & 0x00ffffff;

  // Sign extend from 24 bits to 32 bits
  const signExtended = (offset << 8) >> 8;

  // entry is 0x8000000, PC+8 = 0x8000008
  // target = 0x8000008 + (signExtended << 2)
  const target = 0x8000008 + (signExtended << 2);

  return `0x${target.toString(16).toLowerCase()}`;
};

/**
 * Checks if the Nintendo logo is valid (compressed bitmap at 0x04-0xA0).
 */
export const isValidNintendoLogo = (buffer: Buffer): boolean => buffer.subarray(0x04, 0xa0).equals(NINTENDO_LOGO);

/**
 * Returns the approximate release date range from the first game-code
 * character. The GBA header does not contain an exact release date.
*/
export const getGameCodeDate = (code: string): string => {
  if (!code || code.length < 4) return 'unknown';
  
  return CODE_TYPES[code[0].toUpperCase()] ?? 'unknown';
};

/**
 * Returns the language/region from the game code.
*/
export const getGameCodeLanguage = (code: string): string => {
  if (!code || code.length < 4) return 'unknown';
  
  return LANGUAGES[code[3].toUpperCase()] ?? 'unknown';
};

/**
 * Returns the developer name from the maker code.
*/
export const getDeveloperName = (code: string): string => {
  return DEVELOPERS[code] || `Unknown (${code})`;
};

/**
 * Checks if reserved areas are properly zeroed.
*/
export const isReservedValid = (buffer: Buffer): boolean => {
  return Array.from(buffer).every((byte) => byte === 0);
};