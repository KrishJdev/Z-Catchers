import { actionRoute } from './actionResponse';
import { modIssue } from './modFeedback';

export function modRoute(handler: (request: Request) => Promise<Response>) {
  return actionRoute(handler, modIssue);
}
