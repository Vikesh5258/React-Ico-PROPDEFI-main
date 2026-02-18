const fastify = require('fastify')({logger:true,caseSensitive: false,bodyLimit: 50 * 1024 * 1024,});
const path = require('path');
const fastifyStatic = require('@fastify/static');
const BlockchainEventListener = require('./Services/BlockchainEventListener');

fastify.register(require('@fastify/cors'), {
    origin: [
        "http://localhost:3030",
        "http://127.0.0.1:3030",
        "http://localhost:3031",
        "http://127.0.0.1:3031",
        "http://localhost:3032",
        "http://127.0.0.1:3032",
        "http://localhost:3001",
        "https://propdefi.io",
        "https://buy.propdefi.io"
    ],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],
    allowedHeaders: ['Content-Type', 'Accept', 'Authorization']
})
fastify.register(require('@fastify/formbody'));

fastify.register(require('./Plugins/Mysql'))

fastify.register(fastifyStatic, {
    root: path.join(__dirname, '..', 'public'),
    prefix: '/',
});

fastify.register(require('./Controllers/UserController'),{prefix:"/api/v2"});
fastify.register(require('./Controllers/AdminController'),{prefix:"/api/admin"})

// Initialize blockchain event listener
const blockchainListener = new BlockchainEventListener(fastify);

// Start listening to blockchain events
fastify.addHook('onReady', async () => {
    try {
        await blockchainListener.startListening();
        
        // Fetch historical transactions after starting listener
        setTimeout(async () => {
            try {
                await blockchainListener.fetchHistoricalTransactions();
            } catch (error) {
                console.error('Error fetching historical transactions:', error);
            }
        }, 5000); // Wait 5 seconds for server to fully start
        
    } catch (error) {
        console.error('Failed to start blockchain event listener:', error);
    }
});

// Global error handler to ensure UI receives consistent JSON { status:false, msg }
fastify.setErrorHandler((error, request, reply) => {
    fastify.log.error('Global error handler caught:', error);
    const msg = (error && error.message) ? error.message : 'Internal Server Error';
    const statusCode = error && error.statusCode ? error.statusCode : 500;
    reply.code(statusCode).send({ status: false, msg });
});

// Graceful shutdown
process.on('SIGINT', async () => {
    try {
        await blockchainListener.stopListening();
        await fastify.close();
    } catch (error) {
        console.error('Error during shutdown:', error);
        process.exit(1);
    }
});

process.on('SIGTERM', async () => {
    try {
        await blockchainListener.stopListening();
        await fastify.close();
    } catch (error) {
        console.error('Error during shutdown:', error);
        process.exit(1);
    }
});

fastify.listen({ port: 3005 }, (err, address) => {
    if (err) {
      fastify.log.error(err);
      process.exit(1);
    }
    fastify.log.info(`Server listening at ${address}`);
  });