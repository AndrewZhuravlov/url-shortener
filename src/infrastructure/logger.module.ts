import crypto from 'node:crypto';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { Environment } from '../common/enums/environment.enum';

export const AppLoggerModule = LoggerModule.forRootAsync({
	imports: [ConfigModule],
	inject: [ConfigService],
	useFactory: (configService: ConfigService) => ({
		pinoHttp: {
			level: configService.get('app.NODE_ENV') === Environment.Production ? 'info' : 'debug',
			genReqId: (req, res) => {
				const existingId = req.headers['x-request-id'];
				if (existingId) {
					return existingId;
				}
				const requestId = crypto.randomUUID();
				res.setHeader('x-request-id', requestId);
				return requestId;
			},
			redact: {
				paths: ['req.headers.authorization', 'req.headers.cookie', 'req.body.password', 'password'],
				censor: '[Redacted]',
			},
			transport:
				configService.get('app.NODE_ENV') !== Environment.Production
					? {
							target: 'pino-pretty',
							options: {
								singleLine: true,
							},
						}
					: undefined,
		},
	}),
});
