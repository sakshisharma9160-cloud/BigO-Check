import { handleExecuteRequest } from '../server/execute.ts';

export const config = { maxDuration: 60 };

export default { fetch: handleExecuteRequest };
