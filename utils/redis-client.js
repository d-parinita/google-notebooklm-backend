const { createClient } = require('redis');

const client = createClient({
    username: 'default',
    password: 'YgDRiCUMEruIq04a3LqS3Yx2Dft9a0er',
    socket: {
        host: 'redis-17031.c266.us-east-1-3.ec2.redns.redis-cloud.com',
        port: 17031
    }
});

client.on('error', (err) => console.error('Redis Client Error', err));

(async () => {
    try {
        await client.connect();
        console.log('Connected to Redis Cloud');

        await client.set('foo', 'bar');
        const result = await client.get('foo');
        console.log('Redis test value:', result); 
    } catch (err) {
        console.error('Redis connection failed:', err);
    }
})();

module.exports = client;
