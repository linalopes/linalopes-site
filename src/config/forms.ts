/**
 * Private Google Forms. Only the owner's Google account can submit.
 * Entry IDs are the real prefill keys. Do not replace them.
 */

export const postForm = {
  viewUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLSdN9DYjFty_zR11QHkZ-o0a-kWFtoA8EvX3CHbZt0X_wRfDqg/viewform',
  /** Prefills post_id. */
  postIdEntry: '292739569',
} as const;

export const commentForm = {
  viewUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLSc9E2sGg7IhMGKJmtx7qNSQSbB_fxFA6_rEIGFQfY225_sn4g/viewform',
  /** Prefills comment_id. */
  commentIdEntry: '1539888309',
  /** Prefills post_id. */
  postIdEntry: '1005465866',
} as const;
