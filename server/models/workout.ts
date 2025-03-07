import { Schema, model } from "mongoose";

// Define the Workout schema
const WorkoutSchema: Schema = new Schema({
    name: { type: String, required: true },
    description: { type: String, required: false },
    exercises: [
      {
        exercise: { type: Schema.Types.ObjectId, ref: "Exercise", required: true },
        sets: { type: Number, required: true },
        reps: { type: Number, required: true },
        weight: { type: Number, required: false }, // Optional if bodyweight exercise
      }
    ],
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    isPublic: { type: Boolean, default: false, required: true },
    favoritesCount: { type: Number, default: 0, required: true },
  });

// Create the Workout model
const Workout = model("Workout", WorkoutSchema);

export default Workout;
