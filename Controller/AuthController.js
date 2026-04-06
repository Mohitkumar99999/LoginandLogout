const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserModel = require('../Models/User');


const signup = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        if (!email && !phone) {
            return res.status(400).json({ message: "Email or phone is required" });
        }

        const existingUser = await UserModel.findOne({
            $or: [{ email }, { phone }]
        });
        
        if (existingUser) {
            return res.status(409).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new UserModel({
            name,
            email,
            phone,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({ message: "Signup successful" });

    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};


const login = async (req, res) => {
    try {
        const { email, phone, password } = req.body;

        const user = await UserModel.findOne({
            $or: [{ email }, { phone }]
        });

        if (!user) {
            return res.status(403).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(403).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign(
            { _id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '5m' }
        );

        const userData = user.toObject();
        delete userData.password;

        res.json({
            message: "Login success",
            token,
            user: userData
        });

    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};


const logout = (req, res) => {
    res.json({ message: "Logout successful (token removed)" });
};


const updatePassword = async (req, res) => {
    try {
        const userId = req.user._id;
        const { oldPassword, newPassword } = req.body;

        const user = await UserModel.findById(userId);

        const isMatch = await bcrypt.compare(oldPassword, user.password);

        if (!isMatch) {
            return res.status(400).json({ message: "Old password incorrect" });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.json({ message: "Password updated successfully" });

    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

const updateProfile = async (req, res) => {
    try {
        const userId = req.user._id;
        const { email, phone } = req.body;

        if (!email && !phone) {
            return res.status(400).json({
                message: "At least email or phone must be provided"
            });
        }

        const existingUser = await UserModel.findOne({
            $or: [
                email ? { email } : null,
                phone ? { phone } : null
            ].filter(Boolean)
        });

        if (existingUser && existingUser._id.toString() !== userId) {
            return res.status(409).json({
                message: "Email or phone already in use"
            });
        }

        const user = await UserModel.findById(userId);

        if (email) user.email = email;
        if (phone) user.phone = phone;

        await user.save();

        res.json({
            message: "Profile updated successfully",
            user
        });

    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    signup,
    login,
    logout,
    updatePassword,
    updateProfile
};