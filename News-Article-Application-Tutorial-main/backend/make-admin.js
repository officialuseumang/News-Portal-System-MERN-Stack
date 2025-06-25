import mongoose from 'mongoose';
import User from './models/user.model.js';
import dotenv from 'dotenv';

dotenv.config();

const makeUserAdmin = async (email) => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const user = await User.findOneAndUpdate(
            { email: email },
            { isAdmin: true },
            { new: true }
        );

        if (user) {
            console.log(`✅ User ${email} is now an admin!`);
            console.log('User details:', {
                username: user.username,
                email: user.email,
                isAdmin: user.isAdmin
            });
        } else {
            console.log(`❌ User with email ${email} not found. Please sign up first.`);
        }

        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error.message);
    }
};

// Change this email to the user you want to make admin
const emailToMakeAdmin = process.argv[2] || 'subedironak@gmail.com';
makeUserAdmin(emailToMakeAdmin);
