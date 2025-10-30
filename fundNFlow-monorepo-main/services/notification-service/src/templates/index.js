module.exports = {
    welcome: (data) => ({ subject: 'Welcome to FundNflow', html: `<div><h2>Welcome to FundNflow!</h2><p>Hi ${data.businessName},</p></div>` }),
    otp: (data) => ({ subject: 'Your OTP for FundNflow', html: `<div><h2>Your OTP Code</h2><div>${data.otp}</div></div>` })
};


