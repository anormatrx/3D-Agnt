// github.service.js

import { Octokit } from '@octokit/rest';

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
  throttle: {
    onRateLimit: (retryAfter, options) => {
      console.warn(`RateLimit: ${options.url}`);
      return retryAfter <= 1;
    },
    onAbuseLimit: (retryAfter, options) => {
      console.error(`AbuseLimit: ${options.url}`);
    }
  }
});

export { octokit as github };
