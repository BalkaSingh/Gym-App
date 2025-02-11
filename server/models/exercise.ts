import { Schema, model } from 'mongoose';

// Define the Exercise schema
const ExerciseSchema: Schema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  type: { type: String, required: true },
  bodyPart: { type: String, required: true },
  equipment: { type: String, required: true },
  level: { type: String, required: true },
}, {
  timestamps: true
});

// Create the Exercise model
const Exercise = model('Exercise', ExerciseSchema);

export default Exercise;
