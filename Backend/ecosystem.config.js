module.exports = {
  apps: [
    {
      name: 'api-gateway',
      script: 'services/api-gateway/src/index.js',
      instances: 2,
      exec_mode: 'cluster',
      max_memory_restart: '512M',
      env: { NODE_ENV: 'development', PORT: 3000 },
      env_production: { NODE_ENV: 'production', PORT: 3000 }
    },
    {
      name: 'auth-service',
      script: 'services/auth-service/src/index.js',
      instances: 2,
      exec_mode: 'cluster',
      max_memory_restart: '512M',
      env: { NODE_ENV: 'development', PORT: 3001 },
      env_production: { NODE_ENV: 'production', PORT: 3001 }
    },
    {
      name: 'startup-service',
      script: 'services/startup-service/src/index.js',
      instances: 2,
      exec_mode: 'cluster',
      max_memory_restart: '512M',
      env: { NODE_ENV: 'development', PORT: 3002 },
      env_production: { NODE_ENV: 'production', PORT: 3002 }
    },
    {
      name: 'analysis-service',
      script: 'services/analysis-service/src/index.js',
      instances: 2,
      exec_mode: 'cluster',
      max_memory_restart: '512M',
      env: { NODE_ENV: 'development', PORT: 3003 },
      env_production: { NODE_ENV: 'production', PORT: 3003 }
    },
    {
      name: 'founder-service',
      script: 'services/founder-service/src/index.js',
      instances: 2,
      exec_mode: 'cluster',
      max_memory_restart: '512M',
      env: { NODE_ENV: 'development', PORT: 3004 },
      env_production: { NODE_ENV: 'production', PORT: 3004 }
    },
    {
      name: 'investor-service',
      script: 'services/investor-service/src/index.js',
      instances: 4,
      exec_mode: 'cluster',
      max_memory_restart: '512M',
      env: { NODE_ENV: 'development', PORT: 3005 },
      env_production: { NODE_ENV: 'production', PORT: 3005 }
    },
    {
      name: 'portfolio-service',
      script: 'services/portfolio-service/src/index.js',
      instances: 2,
      exec_mode: 'cluster',
      max_memory_restart: '512M',
      env: { NODE_ENV: 'development', PORT: 3006 },
      env_production: { NODE_ENV: 'production', PORT: 3006 }
    },
    {
      name: 'ai-engine-service',
      script: 'services/ai-engine-service/src/index.js',
      instances: 'max',
      exec_mode: 'cluster',
      max_memory_restart: '1G',
      env: { NODE_ENV: 'development', PORT: 3007 },
      env_production: { NODE_ENV: 'production', PORT: 3007 }
    },
    {
      name: 'notification-service',
      script: 'services/notification-service/src/index.js',
      instances: 2,
      exec_mode: 'cluster',
      max_memory_restart: '256M',
      env: { NODE_ENV: 'development', PORT: 3008 },
      env_production: { NODE_ENV: 'production', PORT: 3008 }
    }
  ]
};
