/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, afterEach, beforeEach } from 'mocha';
import sinon from "sinon";
import jwt from 'jsonwebtoken';
import User from '../models/user';
import WorkoutLog from '../models/workoutLog';
import mongoose from 'mongoose';
import request from "supertest";
import { app } from '../index';
import { expect } from 'chai';
import Workout from '../models/workout';

const mockUser = {
  _id: new mongoose.Types.ObjectId(),
  username: "username"
}

const workoutMock = {
  _id: new mongoose.Types.ObjectId(),
  name: "Upper Body Strength",
  isPublic: true,
  exercises: [{
    _id: "ex123",
    exercise: {
      _id: "exerciseId",
      name: "Bench Press",
      bodyPart: "Chest"
    },
    sets: 3,
    reps: 10,
    weight: 40
  }],
  user: {
    _id: new mongoose.Types.ObjectId(),
    username: "testuser"
  }
};

const workoutLogMock = {
  _id: new mongoose.Types.ObjectId(),
  workout: workoutMock,
  user: mockUser,
  completedOn: '2025-03-28'
};

const workoutMocksForAverages: any[] = [
  {
    _id: new mongoose.Types.ObjectId(),
    workout:{
      _id: new mongoose.Types.ObjectId(),
      name: "Upper Body Strength",
      isPublic: true,
      exercises: [{
        _id: "ex123",
        exercise: {
          _id: "exerciseId",
          name: "Bench Press",
          bodyPart: "Chest"
        },
        sets: 3,
        reps: 10,
        weight: 40
      }],
      user: {
        _id: new mongoose.Types.ObjectId(),
        username: "testuser"
      }
    },
    user: mockUser,
    completedOn: '2025-03-28'
  },
  {
    _id: new mongoose.Types.ObjectId(),
    workout:{
      _id: new mongoose.Types.ObjectId(),
      name: "Upper Body Strength",
      isPublic: true,
      exercises: [{
        _id: "ex123",
        exercise: {
          _id: "exerciseId",
          name: "Bench Press",
          bodyPart: "Chest"
        },
        sets: 3,
        reps: 10,
        weight: 40
      }],
      user: {
        _id: new mongoose.Types.ObjectId(),
        username: "testuser"
      }
    },
    user: mockUser,
    completedOn: '2025-02-28'
  },
  {
    _id: new mongoose.Types.ObjectId(),
    workout:{
      _id: new mongoose.Types.ObjectId(),
      name: "Upper Body Strength",
      isPublic: true,
      exercises: [{
        _id: "ex123",
        exercise: {
          _id: "exerciseId",
          name: "Bench Press",
          bodyPart: "Chest"
        },
        sets: 3,
        reps: 10,
        weight: 40
      }],
      user: {
        _id: new mongoose.Types.ObjectId(),
        username: "testuser"
      }
    },
    user: mockUser,
    completedOn: '2025-01-28'
  },
]

describe("Progress Router", () => {
  beforeEach(() => {
    const jwtVerifiyStub: sinon.SinonStub = sinon.stub(jwt, 'verify');
    const userFindByIdStub: sinon.SinonStub = sinon.stub(User, 'findById');
    jwtVerifiyStub.returns({ userId: "1" });
    userFindByIdStub.resolves(mockUser);
  });

  afterEach(() => {
    sinon.restore();
  });

  it("DELETE /api/progress/delete/:id => Should delete a workout by it's ID", async () => {
    sinon.stub(WorkoutLog, 'findByIdAndDelete').resolves();
    const response = await request(app).delete('/api/progress/delete/abc').set('Authorization', 'Bearer token');
    expect(response.status).to.be.equal(200);
    expect(response.body.message).to.be.equal("succesfully deleted the log");
  });

  it("GET /api/progress/:id => Should get a workout log by ID", async () => {
    sinon.stub(WorkoutLog, 'findById').returns({
      populate: sinon.stub().returns(workoutLogMock)
    } as any);
    const response = await request(app).get('/api/progress/abc').set('Authorization', 'Bearer token');
    expect(response.status).to.be.equal(200);
    expect(response.body._id).to.be.equal(String(workoutLogMock._id));
  });

  it("GET /api/progress/:id => Should get a workout log by ID", async () => {
    sinon.stub(WorkoutLog, 'findById').returns({
      populate: sinon.stub().returns(undefined)
    } as any);
    const response = await request(app).get('/api/progress/abc').set('Authorization', 'Bearer token');
    expect(response.status).to.be.equal(404);
    expect(response.body.message).to.be.equal("Log not found");
  });

  it("PUT /api/progress/update/:id => Should update a workout log by ID", async () => {
    sinon.stub(WorkoutLog, 'findByIdAndUpdate').resolves();
    const response = await request(app).put('/api/progress/update/abc').set('Authorization', 'Bearer token');
    expect(response.status).to.be.equal(200);
    expect(response.body.message).to.be.equal("successfully updated log");
  });

  it("POST /api/progress/between => Should get workouts in between 2 dates", async () => {
    sinon.stub(WorkoutLog, 'find').returns({
      sort: sinon.stub().returns({
        populate: sinon.stub().returns([workoutLogMock, workoutLogMock])
      } as any)
    } as any);

    const response = await request(app)
      .post('/api/progress/between')
      .set('Authorization', 'Bearer token')
      .send({
        begin: '2025-03-26',
        end: '2025-03-30'
      });
    expect(response.status).to.be.equal(200);
    expect(response.body.length).to.be.equal(2);
  });

  it("POST /api/progress/between => Should throw an error if begin date is greater than end date", async () => {
    const response = await request(app)
      .post('/api/progress/between')
      .set('Authorization', 'Bearer token')
      .send({
        begin: '2025-03-30',
        end: '2025-03-26'
      });
    expect(response.status).to.be.equal(400);
    expect(response.body.message).to.be.equal("Begin date cannot be greater than end date");
  });

  it("GET /api/progress => Should get all workout logs for the user", async () => {
    sinon.stub(WorkoutLog, 'find').returns({
      sort: sinon.stub().returns({
        populate: sinon.stub().returns([workoutLogMock, workoutLogMock])
      } as any)
    } as any);

    const response = await request(app).get('/api/progress').set('Authorization', 'Bearer token');
    expect(response.status).to.be.equal(200);
    expect(response.body.length).to.be.equal(2);
  });

  it("POST /api/progress/create => Should create a workout log", async () => {
    sinon.stub(Workout, 'findById').resolves(true);
    sinon.stub(WorkoutLog, 'create').resolves();
    const response = await request(app).post('/api/progress/create').set('Authorization', 'Bearer token').send({
      workoutId: workoutMock._id,
      completedOn: '2025-03-28'
    });
    expect(response.status).to.be.equal(201);
    expect(response.body.message).to.be.equal("successfully created workout log");
  });

  it("POST /api/progress/create => Should throw an error if workout ID is not found", async () => {
    sinon.stub(Workout, 'findById').resolves(false);
    const response = await request(app).post('/api/progress/create').set('Authorization', 'Bearer token').send({
      workoutId: workoutMock._id,
      completedOn: '2025-03-28'
    });
    expect(response.status).to.be.equal(404);
    expect(response.body.message).to.be.equal("Workout ID was not found");
  });

  it("POST /api/progress/totals => Should get the totals of the user's workout logs", async () => {
    sinon.stub(WorkoutLog, 'find').returns({
      populate: sinon.stub().returns([workoutLogMock, workoutLogMock])
    } as any);
    const response = await request(app).get('/api/progress/totals').set('Authorization', 'Bearer token');
    expect(response.status).to.be.equal(200);
    expect(response.body.workouts).to.be.equal(2);
    expect(response.body.sets).to.be.equal(6);
    expect(response.body.reps).to.be.equal(20);
    expect(response.body.weight).to.be.equal(80);
  });

  it("GET /api/progress/average/:months => Should get the average of the user's workout logs for the last 3 months", async () => {
    sinon.stub(WorkoutLog, 'find').returns({
      populate: sinon.stub().returns(workoutMocksForAverages)
    } as any);
    sinon.stub(Array.prototype, 'filter').returns(workoutMocksForAverages as any);
    const response = await request(app).get('/api/progress/average/3').set('Authorization', 'Bearer token');
    expect(response.status).to.be.equal(200);
    expect(response.body.length).to.be.equal(3);
    expect(response.body[0].month).to.be.equal("Jan");
    expect(response.body[0].averageReps).to.be.equal(10);
    expect(response.body[0].averageSets).to.be.equal(3);
    expect(response.body[0].averageWeight).to.be.equal(40);
    expect(response.body[1].month).to.be.equal("Feb");
    expect(response.body[1].averageReps).to.be.equal(10);
    expect(response.body[1].averageSets).to.be.equal(3);
    expect(response.body[1].averageWeight).to.be.equal(40);
    expect(response.body[2].month).to.be.equal("Mar");
    expect(response.body[2].averageReps).to.be.equal(10);
    expect(response.body[2].averageSets).to.be.equal(3);
    expect(response.body[2].averageWeight).to.be.equal(40);
  });

  it("GET /api/progress/average/:months => Should get the average of the user's workout logs for the last 2 months", async () => {
    sinon.stub(WorkoutLog, 'find').returns({
      populate: sinon.stub().returns(workoutMocksForAverages)
    } as any);
    sinon.stub(Array.prototype, 'filter').returns(workoutMocksForAverages as any);
    const response = await request(app).get('/api/progress/average/2').set('Authorization', 'Bearer token');
    expect(response.status).to.be.equal(200);
    expect(response.body.length).to.be.equal(2);
    expect(response.body[0].month).to.be.equal("Feb");
    expect(response.body[0].averageReps).to.be.equal(10);
    expect(response.body[0].averageSets).to.be.equal(3);
    expect(response.body[0].averageWeight).to.be.equal(40);
    expect(response.body[1].month).to.be.equal("Mar");
    expect(response.body[1].averageReps).to.be.equal(10);
    expect(response.body[1].averageSets).to.be.equal(3);
    expect(response.body[1].averageWeight).to.be.equal(40);
  });
});