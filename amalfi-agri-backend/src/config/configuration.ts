import { envSchema } from './env.schema';

export default () => {
  const parsed = envSchema.parse(process.env);
  return {
    ...parsed,
    corsOrigins: parsed.CORS_ORIGINS.split(',').map((x) => x.trim()),
  };
};
