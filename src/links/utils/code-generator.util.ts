import { customAlphabet } from 'nanoid';

export function generateShortCode(alphabet: string, codeLength: number): string {
	const generateCode = customAlphabet(alphabet, codeLength);
	return generateCode();
}
