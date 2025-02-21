import { expect } from "chai";
import sinon from "sinon";
import supertest from "supertest";
import { describe, it, beforeEach, afterEach } from "mocha";
import {app} from "../index";
import Workout from "../models/workout";
import Exercise from "../models/exercise";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import User from "../models/user";


/* eslint-disable @typescript-eslint/no-explicit-any */

// Create a mock
const workoutMock = {
  name: "Upper Body Strength",
  exercises: [{ exercise: new mongoose.Types.ObjectId(), sets: 3, reps: 10, weight: 40 }],
  user: new mongoose.Types.ObjectId(),
};


describe("Workouts api", () => {
  let findWorkoutStub: sinon.SinonStub;
  let findExerciseStub: sinon.SinonStub;
  let createWorkoutStub: sinon.SinonStub;
  let updateWorkoutStub: sinon.SinonStub;

  beforeEach(() => {
    sinon.stub(mongoose, "connect").resolves();
    findWorkoutStub = sinon.stub(Workout, "find");
    findExerciseStub = sinon.stub(Exercise, "find");
    createWorkoutStub = sinon.stub(Workout.prototype, "save");
    updateWorkoutStub = sinon.stub(Workout, "findByIdAndUpdate");

    sinon.stub(User, "findById").resolves(workoutMock.user); 
    sinon.stub(jwt, "verify").resolves({userId: "id"});
  });

  afterEach(() => {
    sinon.restore();
  });

  it("Should return workouts with optional name filter", async () => {
    findWorkoutStub.resolves([workoutMock]);

    const response = await supertest(app).get("/api/workouts?name=Up").set('Authorization', `Bearer token`);

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").that.has.length(1);
    expect(response.body[0]).to.have.property("name", "Upper Body Strength");
  });

  it("Should filter workouts by exercise title", async () => {
    const mockExercise = { _id: new mongoose.Types.ObjectId(), title: "Push Up" };
    findExerciseStub.resolves([mockExercise]);

    findWorkoutStub.resolves([workoutMock]);

    const response = await supertest(app).get("/api/workouts?exercise=Push").set('Authorization', `Bearer token`);

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").that.has.length(1);
    expect(response.body[0]).to.have.property("name", "Upper Body Strength");
  });

  it("Should return empty array if no workouts match the exercise filter", async () => {
    findExerciseStub.resolves([]);
    findWorkoutStub.resolves([]);

    const response = await supertest(app).get("/api/workouts?exercise=NonExisting").set('Authorization', `Bearer token`);

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").that.has.length(0);
  });

  it("Should return workouts even if no filters are provided", async () => {
    findWorkoutStub.resolves([workoutMock]);

    const response = await supertest(app).get("/api/workouts").set('Authorization', `Bearer token`);

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").that.has.length(1);
  });

  it("Should handle internal server error", async () => {
    findWorkoutStub.throws(new Error("Database error"));
    sinon.stub(console, "error"); // Hide intentional error console logging

    const response = await supertest(app).get("/api/workouts").set('Authorization', `Bearer token`);

    expect(response.status).to.equal(500);
    expect(response.body).to.have.property("message", "internal server error");
  });
  it("Should create a new workout", async () => {
    createWorkoutStub.resolves(workoutMock);
    const response = await supertest(app)
      .post("/api/workouts")
      .send({ name: "Upper Body Strength", exercises: [] })
      .set('Authorization', `Bearer token`);
    expect(response.status).to.equal(200);
    expect(response.body).to.have.property("name", "Upper Body Strength");
  });

  it("Should update an existing workout", async () => {
    updateWorkoutStub.resolves(workoutMock);
    const response = await supertest(app)
      .put("/api/workouts/123")
      .send({ name: "Updated Workout", exercises: [] })
      .set('Authorization', `Bearer token`);
    expect(response.status).to.equal(200);
  });

  it("Should add an exercise to a workout", async () => {
    updateWorkoutStub.resolves(workoutMock);
    const response = await supertest(app)
      .put("/api/workouts/123/exercise")
      .send({ exercise: { exercise: new mongoose.Types.ObjectId(), sets: 3, reps: 10, weight: 40 } })
      .set('Authorization', `Bearer token`);
    expect(response.status).to.equal(200);
  });
});
