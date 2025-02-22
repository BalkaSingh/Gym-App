import { expect } from "chai";
import sinon from "sinon";
import supertest from "supertest";
import { describe, it, beforeEach, afterEach } from "mocha";
import {app} from "../index";
import Workout from "../models/workout";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import User from "../models/user";



// Create a mock
const workoutMock = {
  name: "Upper Body Strength",
  exercises: [{ exercise: new mongoose.Types.ObjectId(), sets: 3, reps: 10, weight: 40 }],
  user: new mongoose.Types.ObjectId(),
};


describe("Workouts api", () => {
  let findWorkoutStub: sinon.SinonStub;
  let createWorkoutStub: sinon.SinonStub;
  let updateWorkoutStub: sinon.SinonStub;

  beforeEach(() => {
    sinon.stub(mongoose, "connect").resolves();
    findWorkoutStub = sinon.stub(Workout, "find");
    createWorkoutStub = sinon.stub(Workout.prototype, "save");
    updateWorkoutStub = sinon.stub(Workout, "findByIdAndUpdate");

    sinon.stub(User, "findById").resolves(workoutMock.user); 
    sinon.stub(jwt, "verify").resolves({userId: "id"});
  });

  afterEach(() => {
    sinon.restore();
  });

  it("Should get the workout of an authenticated user", async () => {
    findWorkoutStub.resolves([workoutMock, workoutMock, workoutMock]);
    const response = await supertest(app).get("/api/workouts/").set('Authorization', 'Bearer token');
    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").that.has.length(3);
    expect(response.body[0]).to.have.property("name", "Upper Body Strength");
  });

  it("Should return 401 if user is not authenticated", async () => {
    findWorkoutStub.resolves([workoutMock, workoutMock, workoutMock]);
    const response = await supertest(app).get("/api/workouts/");
    expect(response.status).to.equal(401);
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
