import { Schema, model } from 'mongoose';
import bcrypt from 'bcrypt';
import { Document } from 'mongoose';
import Workout from './workout';

export interface IUser extends Document {
    email: string;
    username: string;
    password: string;
    refreshToken: string | null;
    refreshTokenExpires: Date | null;
    imageUrl?: string;
    favoriteWorkouts: (typeof Workout)[];
    aiRequestsLeft: number;
}

const UserSchema = new Schema<IUser>({
    email: {
        type: String, 
        unique: [true, 'Email already exists'], 
        required: [true, 'Email is required'],
        trim: true,
        lowercase: true,
    },
    username: { 
        type: String, 
        unique: [true, 'Username already exists'], 
        required: [true, 'Username is required'],
        trim: true,
        lowercase: true,
        minLength: [3, 'Username must be at least 3 characters'],
        maxLength: [20, 'Username must be at most 20 characters'],
    },
    password: { 
        type: String,
        // this means that the password will not be returned in the response by default
        select: false, 
        required: [true, 'Password is required'],
        minLength: [6, 'Password must be at least 6 characters'],
        maxLength: [100, 'Password must be at most 100 characters'],
    },
    refreshToken: {
        type: String,
    },
    refreshTokenExpires: {
        type: Date,
    },
    imageUrl: {
        type: String,
        default: "",
    },
    favoriteWorkouts: [{ type: Schema.Types.ObjectId, ref: 'Workout' }],
    aiRequestsLeft: {
        type: Number,
        default: 2,
        min: [0, 'AI requests left cannot be negative'],
        max: [100, 'AI requests left cannot exceed 100'],
    },
});

UserSchema.pre<IUser>('save', async function(next) {
    if (!this.isModified('password')) return next();
    try {
        // bcrypt is just chill like that and handles salt automatically
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error : unknown) {
        console.error(error);
        next(new Error('Error hashing password'));
    }
});

const User = model<IUser>("User", UserSchema);

export default User;