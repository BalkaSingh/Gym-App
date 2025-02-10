import { Schema, model } from 'mongoose';
import bcrypt from 'bcrypt';

const UserSchema = new Schema({
    username: { type: String, unique: true, required: true },
    password: { type: String, select: false, required: true },
});

UserSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    try {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error : unknown) {
        console.error(error);
        next(new Error('Error hashing password'));
    }
});


const User = model("User", UserSchema);

export default User;