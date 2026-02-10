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

        // MetaReach API Integration (Placeholder)
        /*
        const response = await axios.post(process.env.METAREACH_API_URL + '/send', {
          apiKey: process.env.METAREACH_API_KEY,
          sender: process.env.METAREACH_SENDER_ID,
          to: phone,
          message: `Your RoboAIPaths verification code is ${otp}. Valid for 5 minutes.`
        });
        return response.data.success;
        */

        // For now, simulate success
        console.log(`[OTP-PROD-MOCK] Sending OTP ${otp} to ${phone}`);
        return true;
    } catch (error) {
        console.error('Error sending OTP:', error);
        return false;
    }
};
