const crypto = require('crypto');

exports.generateHash = (params, salt) => {
    let hashString =
        params.key +
        '|' +
        params.txnid +
        '|' +
        params.amount +
        '|' +
        params.productinfo +
        '|' +
        params.firstname +
        '|' +
        params.email +
        '|' +
        '|' +
        '|' +
        '|' +
        '|' +
        '|' +
        '|' +
        '|' +
        '|' +
        '|' +
        salt;

    return crypto.createHash('sha512').update(hashString).digest('hex');
};

exports.verifyHash = (params, salt) => {
    let hashString =
        salt +
        '|' +
        params.status +
        '|' +
        params.udf10 +
        '|' +
        params.udf9 +
        '|' +
        params.udf8 +
        '|' +
        params.udf7 +
        '|' +
        params.udf6 +
        '|' +
        params.udf5 +
        '|' +
        params.udf4 +
        '|' +
        params.udf3 +
        '|' +
        params.udf2 +
        '|' +
        params.udf1 +
        '|' +
        params.email +
        '|' +
        params.firstname +
        '|' +
        params.productinfo +
        '|' +
        params.amount +
        '|' +
        params.txnid +
        '|' +
        params.key;

    const calculatedHash = crypto.createHash('sha512').update(hashString).digest('hex');
    return calculatedHash === params.hash;
};
