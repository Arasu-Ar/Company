const cloudinary = require('../config/cloudinary');


const uploadToCloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            { resource_type: 'auto' },
            (error, result) => {
                if (error) {
                    console.error('Error while uploading to cloudinary:', error);
                    return reject(new Error('while uploading to cloudinary'));
                }
                resolve({
                    url: result.secure_url,
                    publicId: result.public_id
                });
            }
        );
        uploadStream.end(buffer);
    });
};

module.exports = {
     uploadToCloudinary,
};