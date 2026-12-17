// Worker entrypoint: Astro handles HTTP; the daily cron sends scheduled gift emails.
import { handle } from '@astrojs/cloudflare/handler';
import { deliverDueGifts } from './lib/fulfill';
import { makeDeps, type AppEnv } from './lib/env';

export default {
  async fetch(request: Request, env: any, ctx: ExecutionContext) {
    return handle(request, env, ctx);
  },
  async scheduled(_controller: ScheduledController, env: AppEnv, ctx: ExecutionContext) {
    ctx.waitUntil(
      deliverDueGifts(makeDeps(env)).then((r) => console.log(`[cron] gifts sent=${r.sent} failed=${r.failed}`)),
    );
  },
};
