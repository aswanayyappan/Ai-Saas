const dns = require('node:dns');
const hostname = '_mongodb._tcp.cluster0.w1jowk8.mongodb.net';

dns.resolveSrv(hostname, (err, addresses) => {
    if (err) {
        console.error('DNS ResolveSrv Error:', err);
        process.exit(1);
    }
    console.log('DNS ResolveSrv Success:', addresses);
    process.exit(0);
});
