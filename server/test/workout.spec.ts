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
  isPublic: true
};


describe("Workouts api", () => {
  let findWorkoutStub: sinon.SinonStub;
  let createWorkoutStub: sinon.SinonStub;
  let updateWorkoutStub: sinon.SinonStub;
  let typesObjectIdStub: sinon.SinonStub;
  let findUserByIdStub: sinon.SinonStub;
  let jwtVerifyStub: sinon.SinonStub;
  let findWorkoutByIdStub: sinon.SinonStub;
  let workoutAggregateStub: sinon.SinonStub;

  beforeEach(() => {
    sinon.stub(mongoose, "connect").resolves();
    findWorkoutStub = sinon.stub(Workout, "find");
    createWorkoutStub = sinon.stub(Workout.prototype, "save");
    updateWorkoutStub = sinon.stub(Workout, "findByIdAndUpdate");
    typesObjectIdStub = sinon.stub(mongoose.Types.ObjectId, "isValid");
    findUserByIdStub = sinon.stub(User, "findById");
    jwtVerifyStub = sinon.stub(jwt, "verify");
    findWorkoutByIdStub = sinon.stub(Workout, "findById");
    workoutAggregateStub = sinon.stub(Workout, "aggregate");
  });

  afterEach(() => {
    sinon.restore();
  });

  it("Should get the workout of an authenticated user", async () => {
    findUserByIdStub.resolves(workoutMock.user); 
    jwtVerifyStub.resolves({userId: "id"});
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

  it("Should return 400 if user ID is not a valid format", async () => {
    typesObjectIdStub.returns(false);
    const response = await supertest(app).get("/api/workouts/user/123");
    expect(response.status).to.equal(400);
    expect(response.body.message).to.eq("ID is not valid");
  });

  it("Should return 404 if user ID is not found", async () => {
    typesObjectIdStub.returns(true);
    findUserByIdStub.resolves(undefined); 
    const response = await supertest(app).get("/api/workouts/user/not-found");
    expect(response.status).to.equal(404);
    expect(response.body.message).to.eq("user ID not found");
  });

  it("Should get all the public workouts of another user", async () => {
    typesObjectIdStub.returns(true);
    findUserByIdStub.resolves({});
    findWorkoutStub.returns({
      populate: sinon.stub().resolves([workoutMock, workoutMock, workoutMock])
    });
    const response = await supertest(app).get("/api/workouts/user/abcdefg");
    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").of.length(3);
  }); 

  it("Should return 404 if you try to get a workout that doesn't exist", async () => {
    findUserByIdStub.resolves(workoutMock.user); 
    jwtVerifyStub.resolves({userId: "id"});
    findWorkoutByIdStub.resolves(undefined);
    const response = await supertest(app).get("/api/workouts/workout/abc").set('Authorization', 'Bearer token');
    expect(response.status).to.equal(404);
    expect(response.body.message).to.eq("Workout not found");
  });

  it("Should return 404 if you try to get a workout that isn't yours and is private", async () => {
    findUserByIdStub.resolves(workoutMock.user); 
    jwtVerifyStub.resolves({userId: "id"});
    findWorkoutByIdStub.resolves({
      name: "Upper Body Strength",
      exercises: [{ exercise: new mongoose.Types.ObjectId(), sets: 3, reps: 10, weight: 40 }],
      user: "not-your-id",
      isPublic: false
    });
    const response = await supertest(app).get("/api/workouts/workout/abc").set('Authorization', 'Bearer token');
    expect(response.status).to.equal(401);
    expect(response.body.message).to.eq("Workout does not belong to user, and is marked as private");
  });

  it("Should return 200 if you try to get a workout that isn't yours and is public", async () => {
    findUserByIdStub.resolves(workoutMock.user); 
    jwtVerifyStub.resolves({userId: "id"});
    const w = {
      name: "Upper Body Strength",
      exercises: [{ exercise: new mongoose.Types.ObjectId(), sets: 3, reps: 10, weight: 40 }],
      user: "not-your-id",
      isPublic: true
    }
    findWorkoutByIdStub.resolves(w);
    const response = await supertest(app).get("/api/workouts/workout/abc").set('Authorization', 'Bearer token');
    expect(response.status).to.equal(200);
    expect(response.body).to.have.property("name", "Upper Body Strength");
  });

  it("Should find workouts with similar name", async () => {
    workoutAggregateStub.resolves([workoutMock]);
    const response = await supertest(app).get("/api/workouts/search?name=upper");
  });

  it("Should create a new workout", async () => {
    findUserByIdStub.resolves(workoutMock.user); 
    jwtVerifyStub.resolves({userId: "id"});
    createWorkoutStub.resolves(workoutMock);
    const response = await supertest(app)
      .post("/api/workouts")
      .send({ name: "Upper Body Strength", exercises: [] })
      .set('Authorization', `Bearer token`);
    expect(response.status).to.equal(200);
    expect(response.body).to.have.property("name", "Upper Body Strength");
  });

  it("Should update an existing workout", async () => {
    findUserByIdStub.resolves(workoutMock.user); 
    jwtVerifyStub.resolves({userId: "id"});
    updateWorkoutStub.resolves(workoutMock);
    const response = await supertest(app)
      .put("/api/workouts/123")
      .send({ name: "Updated Workout", exercises: [] })
      .set('Authorization', `Bearer token`);
    expect(response.status).to.equal(200);
  });

  it("Should add an exercise to a workout", async () => {
    findUserByIdStub.resolves(workoutMock.user); 
    jwtVerifyStub.resolves({userId: "id"});
    updateWorkoutStub.resolves(workoutMock);
    const response = await supertest(app)
      .put("/api/workouts/123/exercise")
      .send({ exercise: { exercise: new mongoose.Types.ObjectId(), sets: 3, reps: 10, weight: 40 } })
      .set('Authorization', `Bearer token`);
    expect(response.status).to.equal(200);
  });
});
