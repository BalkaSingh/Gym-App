import mongoose, { Schema } from "mongoose";

const WorkoutLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User",
    required: true
  },
  workout: {
    name: { type: String, required: true },
    description: { type: String, required: false },
    exercises: [
      {
        exercise: { type: Schema.Types.ObjectId, ref: "Exercise", required: true },
        sets: { type: Number, required: true },
        reps: { type: Number, required: true },
        weight: { type: Number, required: false }
      }
    ],
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    isPublic: { type: Boolean, default: false, required: true },
    favoritesCount: { type: Number, default: 0, required: true },
  },
  completedOn: {
    type: Date,
    required: true,
    default: Date.now
  }
});

const WorkoutLog = mongoose.model("WorkoutLog", WorkoutLogSchema);

export default WorkoutLog;