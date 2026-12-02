// PM2 settings. Start with: pm2 start deploy/ecosystem.config.cjs
// The port and passwords come from the .env file in the project folder.
module.exports = {
  apps: [
    {
      name: 'portfolio',
      cwd: __dirname + '/..',
      script: 'npm',
      args: 'start',
      env: {
        NODE_ENV: 'production',
        // Only the reverse proxy (nginx) on this machine can reach the app.
        HOST: '127.0.0.1',
      },
      max_restarts: 10,
      restart_delay: 3000,
    },
  ],
}
