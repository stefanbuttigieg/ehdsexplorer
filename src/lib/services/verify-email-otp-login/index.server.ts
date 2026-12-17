import { handleEmailMfa } from '../_shared/mfa-email.ts';
export default (req: Request) => handleEmailMfa(req, true);
