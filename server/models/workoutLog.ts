import mongoose from "mongoose";

const WorkoutLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User",
    required: true
  },
  workout: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Workout",
    required: true
  },
  completedOn: {
    type: Date,
    required: true,
    default: Date.now
  }
});

const WorkoutLog = mongoose.model("WorkoutLog", WorkoutLogSchema);

export default WorkoutLog;