import { Schema, model } from "mongoose";


// Define the Workout schema
const WorkoutSchema: Schema = new Schema({
  name: { type: String, required: true },
  exercises: [{ type: Schema.Types.ObjectId, ref: "Exercise" }],
}, {
  timestamps: true
});

// Create the Workout model
const Workout = model("Workout", WorkoutSchema);

export default Workout;
