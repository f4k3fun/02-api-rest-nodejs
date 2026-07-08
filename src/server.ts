import { env } from './env/index.js'

import { app } from './app.js'

app
  .listen({
    port: env.PORT,
  })
  .then(() => {
    console.log('HTTP Server Running')
  })
  .catch((err) => {
    app.log.error(err)
    console.error('Failed to start HTTP server', err)
    process.exit(1)
  })
