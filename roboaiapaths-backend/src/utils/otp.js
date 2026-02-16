const axios = require('axios');

exports.generateOTP = () => {
    // Generate a 6-digit random number
    const digits = '0123456789';
    let OTP = '';
    for (let i = 0; i < 6; i++) {
        OTP += digits[Math.floor(Math.random() * 10)];
    }
    return OTP;
};

exports.sendOTP = async (phone, otp) => {
    try {
        // In development/test mode, just log the OTP
        if (process.env.NODE_ENV !== 'production') {
            console.log('\n================================================================');
            console.log(`🔑 [OTP-DEV] LOGIN CODE: ${otp} | Sent to: ${phone}`);
            console.log('================================================================\n');
            return true;
        }

        // SMSMetaReach API Integration
        const response = await axios.post(`${process.env.METAREACH_API_URL}/send`, {
            api_key: process.env.METAREACH_API_KEY,
            sender_id: process.env.METAREACH_SENDER_ID || 'ROBOPTH',
            mobile: phone,
            message: `Your roboaipaths verification code is: ${otp}. Valid for 5 minutes. Do not share this code.`,
            type: 'text'
        });

        if (response.data && (response.data.status === 'success' || response.data.code === 200)) {
            console.log(`[OTP-PROD] Sent OTP ${otp} to ${phone} via SMSMetaReach`);
            return true;
        }

        console.error('SMSMetaReach response error:', response.data);
        return false;
    } catch (error) {
        console.error('Error sending OTP:', error);
        return false;
    }
};
