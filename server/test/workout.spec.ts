import { expect } from "chai";
import sinon from "sinon";
import supertest from "supertest";
import { describe, it, beforeEach, afterEach } from "mocha";
import {app} from "../index";
import Workout from "../models/workout";
import Exercise from "../models/exercise";
import mongoose from "mongoose";

// Create a mock
const workoutMock = {
  name: "Upper Body Strength",
  exercises: [{ exercise: new mongoose.Types.ObjectId(), sets: 3, reps: 10, weight: 40 }],
};

describe("GET /api/workouts", () => {
  let findWorkoutStub: sinon.SinonStub;
  let findExerciseStub: sinon.SinonStub;

  beforeEach(() => {
    sinon.stub(mongoose, "connect").resolves();
    findWorkoutStub = sinon.stub(Workout, "find");
    findExerciseStub = sinon.stub(Exercise, "find");
  });

  afterEach(() => {
    sinon.restore();
  });

  it("Should return workouts with optional name filter", async () => {
    findWorkoutStub.resolves([workoutMock]); 

    const response = await supertest(app).get("/api/workouts?name=Up");

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").that.has.length(1);
    expect(response.body[0]).to.have.property("name", "Upper Body Strength");
  });

  it("Should filter workouts by exercise title", async () => {
    const mockExercise = { _id: new mongoose.Types.ObjectId(), title: "Push Up" };
    findExerciseStub.resolves([mockExercise]);

    findWorkoutStub.resolves([workoutMock]);

    const response = await supertest(app).get("/api/workouts?exercise=Push");

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").that.has.length(1);
    expect(response.body[0]).to.have.property("name", "Upper Body Strength");
  });

  it("Should return empty array if no workouts match the exercise filter", async () => {
    findExerciseStub.resolves([]);
    findWorkoutStub.resolves([]);

    const response = await supertest(app).get("/api/workouts?exercise=NonExisting");

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").that.has.length(0);
  });

  it("Should return workouts even if no filters are provided", async () => {
    findWorkoutStub.resolves([workoutMock]);

    const response = await supertest(app).get("/api/workouts");

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").that.has.length(1);
  });

  it("Should handle internal server error", async () => {
    findWorkoutStub.throws(new Error("Database error"));

    const response = await supertest(app).get("/api/workouts");

    expect(response.status).to.equal(500);
    expect(response.body).to.have.property("message", "Error retrieving workouts");
  });
});
