import { commentForm, postForm } from '../../config/forms.ts';
import { requireUuid } from './values.ts';

function formUrl(viewUrl: string, fields: Record<string, string>): string {
  const url = new URL(viewUrl);
  const params = new URLSearchParams();
  params.set('usp', 'pp_url');
  for (const [key, value] of Object.entries(fields)) {
    params.set(`entry.${key}`, value);
  }
  url.search = params.toString();
  return url.toString();
}

/** Opens the New Post form with a permanent post id. */
export function newPostFormUrl(postId: string): string {
  const id = requireUuid(postId, 'post_id');
  return formUrl(postForm.viewUrl, { [postForm.postIdEntry]: id });
}

/** Opens the New Comment form with a new comment id and the parent post id. */
export function newCommentFormUrl(postId: string, commentId: string): string {
  const post = requireUuid(postId, 'post_id');
  const comment = requireUuid(commentId, 'comment_id');
  return formUrl(commentForm.viewUrl, {
    [commentForm.commentIdEntry]: comment,
    [commentForm.postIdEntry]: post,
  });
}
