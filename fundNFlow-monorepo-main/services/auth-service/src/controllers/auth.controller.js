const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const User = require('../models/User');
const Otp = require('../models/Otp');

const genOtp = (n = 6) => {
    const d = '0123456789';
    let r = '';
    for (let i = 0; i < n; i++) r += d[Math.floor(Math.random() * d.length)];
    return r;
};

const tokenFor = (id) => jwt.sign({ id }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '30d' });

const sendOtp = async (mobile, otp) => {
    const url = process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:5007';
    await axios.post(`${url}/send-sms`, { mobile, message: `Your OTP is ${otp}` }).catch(() => { });
};

const sendOtpEmail = async (to, otp) => {
    const url = process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:5007';
    await axios.post(`${url}/send-email`, { to, template: 'otp', data: { otp } }).catch(() => { });
};

const sendOtpHandler = async (req, res) => {
    const { mobile } = req.body;
    const otp = genOtp(6);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await Otp.create({ mobile, otp, purpose: 'registration', expiresAt });
    console.log('otp sent', otp);
    await sendOtp(mobile, otp);
    res.json({ success: true, message: 'otp sent' });
};

const verifyOtp = async (req, res) => {
    const { mobile, otp } = req.body;
    const record = await Otp.findOne({ mobile, otp, expiresAt: { $gt: new Date() } }).sort({ createdAt: -1 });
    if (!record) return res.status(400).json({ success: false, message: 'invalid or expired otp' });
    if (!record.verified) {
        record.verified = true;
        await record.save();
    }
    const verificationToken = jwt.sign({ mobile, purpose: 'registration' }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '10m' });
    res.json({ success: true, message: 'otp verified', data: { verificationToken } });
};

const sendLoginOtp = async (req, res) => {
    const { mobile, email } = req.body;
    let user = null;
    if (mobile) user = await User.findOne({ mobile, status: 'active' });
    if (!user && email) user = await User.findOne({ email, status: 'active' });
    if (!user) return res.status(404).json({ success: false, message: 'user not found' });
    const otp = genOtp(6);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await Otp.create({ mobile: mobile || undefined, email: email || undefined, otp, purpose: 'login', expiresAt });
    console.log('otp sent', otp);
    if (mobile) await sendOtp(mobile, otp);
    else if (email) await sendOtpEmail(email, otp);
    res.json({ success: true, message: 'otp sent' });
};

const verifyLoginOtp = async (req, res) => {
    const { mobile, email, otp } = req.body;
    const query = { otp, purpose: 'login', expiresAt: { $gt: new Date() } };
    if (mobile) query.mobile = mobile;
    if (!mobile && email) query.email = email;
    const record = await Otp.findOne(query).sort({ createdAt: -1 });
    if (!record) return res.status(400).json({ success: false, message: 'invalid or expired otp' });
    if (!record.verified) {
        record.verified = true;
        await record.save();
    }
    let user = null;
    if (mobile) user = await User.findOne({ mobile, status: 'active' });
    if (!user && email) user = await User.findOne({ email, status: 'active' });
    if (!user) return res.status(404).json({ success: false, message: 'user not found' });
    const token = tokenFor(user._id.toString());
    user.lastLoginAt = new Date();
    user.loginCount = (user.loginCount || 0) + 1;
    await user.save();
    res.json({ success: true, message: 'login ok', data: { user: { id: user._id, businessName: user.businessName, email: user.email, mobile: user.mobile }, token } });
};

const register = async (req, res) => {
    const { businessName, email, mobile, pan, gstin, verificationToken } = req.body;
    try {
        const payload = jwt.verify(verificationToken, process.env.JWT_SECRET || 'dev_secret');
        if (payload.purpose !== 'registration' || payload.mobile !== mobile) {
            return res.status(400).json({ success: false, message: 'invalid verification token' });
        }
    } catch (e) {
        return res.status(400).json({ success: false, message: 'invalid or expired verification token' });
    }
    const exists = await User.findOne({ $or: [{ email }, { mobile }] });
    if (exists) return res.status(400).json({ success: false, message: 'user exists' });
    let panVerified = false;
    let gstVerified = false;
    if (pan) {
        const url = process.env.VERIFICATION_SERVICE_URL || 'http://localhost:5002';
        const resp = await axios.post(`${url}/verify-status/pan`, { pan }).then(r => r.data).catch(() => ({ verified: false }));
        panVerified = !!resp.verified;
    }
    if (gstin) {
        const url = process.env.VERIFICATION_SERVICE_URL || 'http://localhost:5002';
        const resp = await axios.post(`${url}/verify-status/gst`, { gstin }).then(r => r.data).catch(() => ({ verified: false }));
        gstVerified = !!resp.verified;
    }
    const user = await User.create({ businessName, email, mobile, mobileVerified: true, pan, gstin, panVerified, gstVerified, status: 'active' });
    const token = tokenFor(user._id.toString());
    res.status(201).json({ success: true, message: 'registered', data: { user: { id: user._id, businessName, email, mobile, panVerified, gstVerified }, token } });
};

const login = async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email, status: 'active' }).select('+password');
    if (!user) return res.status(401).json({ success: false, message: 'invalid credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ success: false, message: 'invalid credentials' });
    const token = tokenFor(user._id.toString());
    user.lastLoginAt = new Date();
    user.loginCount = (user.loginCount || 0) + 1;
    await user.save();
    res.json({ success: true, message: 'login ok', data: { user: { id: user._id, businessName: user.businessName, email: user.email, mobile: user.mobile }, token } });
};
const devRegister = async (req, res) => {
    const { businessName, email, mobile, password } = req.body;
    const exists = await User.findOne({ $or: [{ email }, { mobile }] });
    if (exists) return res.status(400).json({ success: false, message: 'user exists' });
    const hashed = await bcrypt.hash(password || 'Passw0rd!', 10);
    const user = await User.create({ businessName: businessName || 'Demo Biz', email, mobile, password: hashed, mobileVerified: true, status: 'active' });
    const token = tokenFor(user._id.toString());
    res.status(201).json({ success: true, message: 'registered', data: { user: { id: user._id, businessName: user.businessName, email: user.email, mobile: user.mobile }, token } });
};
const devToken = async (req, res) => {
    const { userId, email } = req.body;
    let user = null;
    if (userId) user = await User.findById(userId);
    if (!user && email) user = await User.findOne({ email });
    if (!user) return res.status(404).json({ success: false, message: 'user not found' });
    const token = tokenFor(user._id.toString());
    res.json({ success: true, message: 'token issued', data: { token } });
};

module.exports = { sendOtp: sendOtpHandler, verifyOtp, register, login, devRegister, devToken, sendLoginOtp, verifyLoginOtp };


