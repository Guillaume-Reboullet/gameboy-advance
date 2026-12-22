export const HEADER_SIZE = 0xc0;
export const TITLE_START = 0xa0;
export const TITLE_END = 0xac;
export const GAME_CODE_START = 0xac;
export const GAME_CODE_END = 0xb0;
export const MAKER_CODE_START = 0xb0;
export const MAKER_CODE_END = 0xb2;

export const NINTENDO_LOGO = Buffer.from(
  '24ffae51699aa2213d84820a84e409ad' +
  '11248b98c0817f21a352be199309ce20' +
  '10464a4af82731ec58c7e83382e3cebf' +
  '85f4df94ce4b09c194568ac01372a7fc' +
  '9f844d73a3ca9a615897a327fc039876' +
  '231dc7610304ae56bf38840040a70efd' +
  'ff52fe036f9530f197fbc08560d68025' +
  'a963be03014e38e2f9a234ffbb3e0344' +
  '780090cb88113a9465c07c6387f03caf' +
  'd625e48b380aac7221d4f807',
  'hex',
);

export const CODE_TYPES: Record<string, string> = {
  A: '2001..2003 (old)',
  B: '2003.. (newer)',
  C: 'possibly newer titles',
  F: 'Famicom/NES Series',
  K: 'Yoshi/Koro Koro Puzzle (acceleration sensor)',
  P: 'e-Reader (dot-code scanner)',
  R: 'Warioware Twisted (rumble/gyro sensor)',
  U: 'Boktai 1/2 (RTC/solar sensor)',
  V: 'Drill Dozer (rumble)',
};

export const LANGUAGES: Record<string, string> = {
  J: 'Japan/Japanese',
  P: 'Europe/Elsewhere',
  F: 'France/French',
  S: 'Spain/Spanish',
  E: 'USA/English',
  D: 'Germany/German',
  I: 'Italy/Italian',
};

export const DEVELOPERS: { [key: string]: string } = {
  '01': 'Nintendo',
};
