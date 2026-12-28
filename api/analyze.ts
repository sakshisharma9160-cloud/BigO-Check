import { handleAnalyzeRequest } from '../server/analyze.ts';

export const config = { maxDuration: 60 };

export default { fetch: handleAnalyzeRequest };
