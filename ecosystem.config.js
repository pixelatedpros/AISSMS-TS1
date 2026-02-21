module.exports = {
  apps: [
    {
      name: 'aissms-webscraper',
      script: 'npm',
      args: 'start',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
