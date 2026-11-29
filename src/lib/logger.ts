const isDev = process.env.NODE_ENV !== 'production';

export const logger = {
  info: (message: string, ...args: unknown[]): void => {
    if (isDev) {
      console.info(message, ...args);
    }
  },
  warn: (message: string, ...args: unknown[]): void => {
    if (isDev) {
      console.warn(message, ...args);
    }
  },
  error: (message: string, ...args: unknown[]): void => {
    if (isDev) {
      console.error(message, ...args);
    }
  },
};
