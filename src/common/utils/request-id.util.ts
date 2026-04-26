import { randomUUID } from 'node:crypto';
import type { IncomingHttpHeaders } from 'node:http';

type RequestWithHeaders = {
	headers: IncomingHttpHeaders;
};

type ResponseWithSetHeader = {
	setHeader: (name: string, value: string) => void;
};

export function genRequestId(req: RequestWithHeaders, res: ResponseWithSetHeader): string {
	const existingId = req.headers['x-request-id'];

	if (typeof existingId === 'string' && existingId.length > 0) {
		return existingId;
	}

	const requestId = randomUUID();
	res.setHeader('x-request-id', requestId);
	return requestId;
}
