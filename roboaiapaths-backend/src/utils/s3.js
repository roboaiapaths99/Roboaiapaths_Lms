const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const fs = require('fs');
const path = require('path');

const s3 = new S3Client({
    region: 'auto',
    endpoint: process.env.R2_PUBLIC_URL ? `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com` : undefined, // Adjust based on provider
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY
    }
});

exports.uploadFile = async (filePath, key) => {
    const fileStream = fs.createReadStream(filePath);
    const uploadParams = {
        Bucket: process.env.R2_BUCKET_NAME,
        Key: key,
        Body: fileStream
    };
    return s3.send(new PutObjectCommand(uploadParams));
};

exports.getSignedUrl = async (key, expiresIn = 3600) => {
    const command = new GetObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: key
    });
    return getSignedUrl(s3, command, { expiresIn });
};

exports.uploadFolder = async (folderPath, baseKey) => {
    const files = fs.readdirSync(folderPath);
    const uploads = files.map(file => {
        const filePath = path.join(folderPath, file);
        const key = `${baseKey}/${file}`;
        return exports.uploadFile(filePath, key);
    });
    return Promise.all(uploads);
};
