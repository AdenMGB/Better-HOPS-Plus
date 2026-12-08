import { handleApiRequest } from './handle-api'
import type { Env } from './types'

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname.startsWith('/api/')) {
      return handleApiRequest(request, env, ctx)
    }

    const assets = env.ASSETS
    let response = await assets.fetch(request)

    if (response.status === 404 && !url.pathname.startsWith('/assets/')) {
      const indexRequest = new Request(new URL('/index.html', request.url), request)
      response = await assets.fetch(indexRequest)
    }

    ctx.waitUntil(Promise.resolve())
    return response
  },
}