import { readFileSync, writeFileSync } from 'node:fs';
import { calculateHeaderChecksum } from '../utils.ts';
import { NINTENDO_LOGO } from '../constant.ts';

/**
 * Generates a GBA cartridge header, prepends it to the specified binary, 
 * and writes the result to an output file.
 * 
 * @param options Options for generating the header, including the input binary, output file, and optional game name.
 * @returns void
 */
export function generateHeader(options : {binary: string, output: string, name?: string}) {
	const { binary, output, name } = options;

	const filename = output.split("/").pop();
	
	const buffer = new ArrayBuffer(0xC0);
	const header = new DataView(buffer);

	const logo = new Uint8Array(buffer, 0x004, 156);
	const gameTitle = new Uint8Array(buffer, 0x0A0, 12);
	const gameCode  = new Uint8Array(buffer, 0x0AC, 4);
	const makerCode = new Uint8Array(buffer, 0x0B0, 2);
	const reservedArea_1 = new Uint8Array(buffer, 0x0B5, 7);
	const reservedArea_2 = new Uint8Array(buffer, 0x0BE, 2);

	// Entry Point, ARM branch opcode: B 0x080000C0 (little-endian: 2E 00 00 EA)
	header.setUint32(0x000, 0xEA00002E, true);

	// Nintendo Logo
	logo.set(NINTENDO_LOGO);

	// Game Title
	gameTitle.set(Buffer.from(name ? name : (filename ?? ""), "ascii"));

	// Game Code
	gameCode.set(Buffer.from("AA2E", "ascii"));

	// Maker Code
	makerCode.set(Buffer.from("01", "ascii"));

	// Fixed Value
	header.setUint8(0x0B2, 0x96);

	// Main unit code
	header.setUint8(0x0B3, 0x00);

	// Device type
	/* 
	Normally, this entry should be zero. With Nintendo's hardware debugger Bit 7
	identifies the debugging handlers entry point and size of 
	DACS (Debugging And Communication System) memory: Bit7=0: 9FFC000h/8MBIT DACS,
	Bit7=1: 9FE2000h/1MBIT DACS.
	*/
	header.setUint8(0x0B4, 0x00);

	// Reserved Area 1 
	reservedArea_1.set(new Uint8Array(7));

	// Software version
	header.setUint8(0x0BC, 0x00);

	// Complement check
	header.setUint8(0x0BD, calculateHeaderChecksum(Buffer.from(buffer)));

	// Reserved Area 2
	reservedArea_2.set(new Uint8Array(2));

	// Write the header to the output file and append the rest of the binary
	const binaryData = readFileSync(binary);
	const outputData = Buffer.concat([Buffer.from(buffer), binaryData]);
	writeFileSync(output, outputData);
}