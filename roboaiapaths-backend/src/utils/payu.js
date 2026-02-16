const crypto = require('crypto');

exports.generateHash = (params, salt) => {
    const hashString = `${process.env.PAYU_MERCHANT_KEY}|${params.txnid}|${params.amount}|${params.productinfo}|${params.firstname}|${params.email}|||||||||||${salt}`;
    return crypto.createHash('sha512').update(hashString).digest('hex');
};

exports.verifyHash = (params, salt) => {
    const hashString = `${salt}|${params.status}|||||||||||${params.email}|${params.firstname}|${params.productinfo}|${params.amount}|${params.txnid}|${process.env.PAYU_MERCHANT_KEY}`;
    const calculatedHash = crypto.createHash('sha512').update(hashString).digest('hex');
    return calculatedHash === params.hash;
};
