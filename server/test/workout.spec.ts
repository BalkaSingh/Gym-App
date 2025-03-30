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

const favouritedWorkoutMock = {
  _id: "abc123",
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
    _id: "user123",
    username: "testuser"
  },
  favoritesCount: 12
};


describe("Workouts api", () => {
  let findWorkoutStub: sinon.SinonStub;
  let findOneWorkoutStub: sinon.SinonStub;
  let createWorkoutStub: sinon.SinonStub;
  let updateWorkoutStub: sinon.SinonStub;
  let deleteWorkoutStub: sinon.SinonStub;
  let typesObjectIdStub: sinon.SinonStub;
  let findUserByIdStub: sinon.SinonStub;
  let jwtVerifyStub: sinon.SinonStub;
  let findWorkoutByIdStub: sinon.SinonStub;
  let workoutAggregateStub: sinon.SinonStub;
  let countDocumentsStub: sinon.SinonStub;

  beforeEach(() => {
    sinon.stub(mongoose, "connect").resolves();
    findWorkoutStub = sinon.stub(Workout, "find");
    findOneWorkoutStub = sinon.stub(Workout, "findOne");
    createWorkoutStub = sinon.stub(Workout.prototype, "save");
    updateWorkoutStub = sinon.stub(Workout, "findByIdAndUpdate");
    deleteWorkoutStub = sinon.stub(Workout, "deleteOne");
    typesObjectIdStub = sinon.stub(mongoose.Types.ObjectId, "isValid");
    findUserByIdStub = sinon.stub(User, "findById");
    jwtVerifyStub = sinon.stub(jwt, "verify");
    findWorkoutByIdStub = sinon.stub(Workout, "findById");
    workoutAggregateStub = sinon.stub(Workout, "aggregate");
    countDocumentsStub = sinon.stub(Workout, "countDocuments");
  });

  afterEach(() => {
    sinon.restore();
  });

  it("Should get the workout of an authenticated user", async () => {
    findUserByIdStub.returns(workoutMock.user); 
    jwtVerifyStub.resolves({userId: "id"});
    findWorkoutStub.returns({
      populate: sinon.stub().returns({
        populate: sinon.stub().returns([workoutMock, workoutMock, workoutMock])
      })
    });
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
      populate: sinon.stub().returns({
        populate: sinon.stub().returns([workoutMock, workoutMock, workoutMock])
      })
    });
    const response = await supertest(app).get("/api/workouts/user/abcdefg");
    expect(response.status).to.equal(200);
    expect(response.body.workouts).to.be.an("array").of.length(3);
  }); 

  it("Should return 404 if you try to get a workout that doesn't exist", async () => {
    findUserByIdStub.resolves(workoutMock.user); 
    jwtVerifyStub.resolves({userId: "id"});
    findWorkoutByIdStub.returns({
      populate: sinon.stub().returns({
        populate: sinon.stub().returns(undefined)
      })
    });
    const response = await supertest(app).get("/api/workouts/workout/abc").set('Authorization', 'Bearer token');
    expect(response.status).to.equal(404);
    expect(response.body.message).to.eq("Workout not found");
  });

  it("Should return 403 if you try to get a workout that isn't yours and is private", async () => {
    findUserByIdStub.resolves(workoutMock.user); 
    jwtVerifyStub.resolves({userId: "id"});
    const w = {
      name: "Upper Body Strength",
      exercises: [{ exercise: new mongoose.Types.ObjectId(), sets: 3, reps: 10, weight: 40 }],
      user: {_id: "not-your-id"},
      isPublic: false
    }
    findWorkoutByIdStub.returns({
      populate: sinon.stub().returns({
        populate: sinon.stub().returns(w)
      })
    });
    const response = await supertest(app).get("/api/workouts/workout/abc").set('Authorization', 'Bearer token');
    expect(response.status).to.equal(403);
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
    findWorkoutByIdStub.returns({
      populate: sinon.stub().returns({
        populate: sinon.stub().returns(w)
      })
    });
    const response = await supertest(app).get("/api/workouts/workout/abc").set('Authorization', 'Bearer token');
    expect(response.status).to.equal(200);
    expect(response.body).to.have.property("name", "Upper Body Strength");
  });

  it("Should find workouts with similar name", async () => {
    workoutAggregateStub.resolves([workoutMock]);
    const response = await supertest(app).get("/api/workouts/search?name=upper");
    expect(response.status).to.eq(200);
    expect(response.body).to.be.an('array').of.length(1);
    expect(response.body[0]).to.have.property("name", "Upper Body Strength");
  });

  it("Should find workouts with name and specific body part", async () => {
    const workoutMock = {
      _id: "abc123",
      name: "upper body workout",
      isPublic: true,
      exercises: [
        {
          exercise: {
            _id: "abc123",
            name: "Bench Press",
            bodyPart: "chest",
            type: "strength"
          }
        }
      ]
    };
    workoutAggregateStub.resolves([workoutMock]);
    const response = await supertest(app).get("/api/workouts/search?name=Upper&bodyPart=chest");
    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").that.has.length(1);
    expect(response.body[0].name).to.equal("upper body workout");
    expect(response.body[0].exercises).to.be.an("array").of.length(1);
    expect(response.body[0].exercises[0].exercise.bodyPart).to.equal("chest");
  });

  it("Should find workouts with a specific name, bodyPart, and type", async () => {
    const workoutMock = {
      _id: "abc123",
      name: "legs workout",
      isPublic: true,
      exercises: [
        {
          exercise: {
            _id: "abc123",
            name: "Squat",
            bodyPart: "legs",
            type: "strength"
          }
        },
        {
          exercise: {
            _id: "abc124",
            name: "Deadlift",
            bodyPart: "legs",
            type: "strength"
          }
        }
      ]
    };
    workoutAggregateStub.resolves([workoutMock]);
    const response = await supertest(app).get("/api/workouts/search?name=Full&bodyPart=legs&type=strength");
    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").that.has.length(1);
    expect(response.body[0].name).to.equal("legs workout");
    expect(response.body[0].exercises).to.be.an("array").that.has.length(2);
    expect(response.body[0].exercises[0].exercise.name).to.equal("Squat");
    expect(response.body[0].exercises[0].exercise.bodyPart).to.equal("legs");
    expect(response.body[0].exercises[0].exercise.type).to.equal("strength");
    expect(response.body[0].exercises[1].exercise.name).to.equal("Deadlift");
    expect(response.body[0].exercises[1].exercise.bodyPart).to.equal("legs");
    expect(response.body[0].exercises[1].exercise.type).to.equal("strength");
  });
  
  it("Should return paginated workouts (page 1, limit 2)", async () => {
    const workoutMock1 = {
      _id: "abc123",
      name: "w1",
      isPublic: true,
      exercises: []
    };
    const workoutMock2 = {
      _id: "abc123",
      name: "w2",
      isPublic: true,
      exercises: []
    };
    workoutAggregateStub.resolves([workoutMock1, workoutMock2]);
    const response = await supertest(app).get("/api/workouts/search?page=1&limit=2");
    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").that.has.length(2);
    expect(response.body[0].name).to.equal("w1");
    expect(response.body[1].name).to.equal("w2");
  });

  it("Should create a new workout", async () => {
    findOneWorkoutStub.resolves(undefined)
    findUserByIdStub.resolves(workoutMock.user); 
    jwtVerifyStub.resolves({userId: "id"});
    createWorkoutStub.resolves(workoutMock);
    const response = await supertest(app)
      .post("/api/workouts")
      .send({ name: "Upper Body Strength", exercises: [] })
      .set('Authorization', `Bearer token`);
    expect(response.status).to.equal(201);
    expect(response.body).to.have.property("name", "Upper Body Strength");
  });
  
  it("Should return 400 if you make a workout with a duplicate name", async () => {
    findOneWorkoutStub.resolves(workoutMock)
    findUserByIdStub.resolves(workoutMock.user); 
    jwtVerifyStub.resolves({userId: "id"});
    const response = await supertest(app)
      .post("/api/workouts")
      .send({ name: "Upper Body Strength", exercises: [] })
      .set('Authorization', `Bearer token`);
    expect(response.status).to.equal(400);
    expect(response.body.message).to.equal(`You already have a workout called ${workoutMock.name}`);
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

  it("Should return a random public workout", async () => {
    countDocumentsStub.resolves(10);

    const firstPopulateStub = sinon.stub().returns({
      populate: sinon.stub().resolves(workoutMock)
    });
    findOneWorkoutStub.returns({
      skip: sinon.stub().returns({
        populate: firstPopulateStub
      })
    });
    
    const response = await supertest(app).get("/api/workouts/public/random");
    
    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("object");
    expect(response.body).to.have.property("name", "Upper Body Strength");
    expect(response.body).to.have.property("isPublic", true);
    expect(response.body.exercises).to.be.an("array").that.has.length(1);
  });

  it('should return 404 if no workouts are available', async () => {
    countDocumentsStub.resolves(0);

    const response = await supertest(app).get('/api/workouts/public/random');
    
    expect(response.status).to.equal(404);
    expect(response.body.message).to.eq("No public workouts found");
  });

  it("Should return a random workout for the authenticated user", async () => {
    findUserByIdStub.resolves(workoutMock.user); 
    jwtVerifyStub.resolves({userId: "id"});

    countDocumentsStub.resolves(10);

    const firstPopulateStub = sinon.stub().returns({
      populate: sinon.stub().resolves(workoutMock)
    });
    findOneWorkoutStub.returns({
      skip: sinon.stub().returns({
        populate: firstPopulateStub
      })
    });

    const response = await supertest(app).get("/api/workouts/random").set("Authorization", "Bearer token");

    expect(response.status).to.equal(200);
    expect(response.body).to.have.property("name", "Upper Body Strength");
    expect(response.body.exercises).to.be.an("array").that.has.length(1);
  });

  it("Should return 404 if no workouts are found for the authenticated user", async () => {
    findUserByIdStub.resolves(workoutMock.user); 
    jwtVerifyStub.resolves({userId: "id"});
   
    countDocumentsStub.resolves(0);

    const response = await supertest(app).get("/api/workouts/random").set("Authorization", "Bearer token");

    expect(response.status).to.equal(404);
    expect(response.body.message).to.eq("No workouts found for the user");
  });

  it("Should return 200 if the workout deleted successfully", async () => {
    findUserByIdStub.resolves(workoutMock.user);
    jwtVerifyStub.resolves({userId: "id"});
    typesObjectIdStub.returns(true);
    findOneWorkoutStub.returns({
      populate: sinon.stub().resolves(workoutMock)
    });
    deleteWorkoutStub.resolves({ deletedCount: 1 })
  
    const response = await supertest(app).delete(`/api/workouts/delete/${workoutMock._id}`).set("Authorization", "Bearer token");

    expect(response.status).to.equal(200);
    expect(response.body.message).to.equal(`Workout ${workoutMock._id} deleted successfully.`);
  });

  it("Should return 400 if the workout ID is not valid", async () => {
    findUserByIdStub.resolves(workoutMock.user);
    jwtVerifyStub.resolves({userId: "id"});

    const response = await supertest(app).delete("/api/workouts/delete/123abc").set("Authorization", "Bearer token");

    expect(response.status).to.equal(400);
    expect(response.body.message).to.equal("ID is not valid");
  });

  it("Should return 404 if the workout isn't found", async () => {
    findUserByIdStub.resolves(workoutMock.user);
    jwtVerifyStub.resolves({userId: "id"});
    typesObjectIdStub.resolves(true);
    findOneWorkoutStub.returns({
      populate: sinon.stub().resolves(null)
    });

    const response = await supertest(app).delete("/api/workouts/delete/123abc").set("Authorization", "Bearer token");

    expect(response.status).to.equal(404);
    expect(response.body.message).to.equal("Workout not found");
  });

  it("Should return 401 if the user id doesn't match the user id of the workout", async () => {
    findUserByIdStub.resolves(123);
    jwtVerifyStub.resolves({userId: "id"});
    typesObjectIdStub.resolves(true);
    findOneWorkoutStub.returns({
      populate: sinon.stub().resolves(workoutMock)
    });

    const response = await supertest(app).delete("/api/workouts/delete/123abc").set("Authorization", "Bearer token");

    expect(response.status).to.equal(401);
    expect(response.body.message).to.equal("Unauthorized");
  });

  it("Should return 500 if the workout didn't get deleted", async () => {
    findUserByIdStub.resolves(workoutMock.user);
    jwtVerifyStub.resolves({userId: "id"});
    typesObjectIdStub.returns(true);
    findOneWorkoutStub.returns({
      populate: sinon.stub().resolves(workoutMock)
    });
    deleteWorkoutStub.resolves({ deletedCount: 0 })
  
    const response = await supertest(app).delete(`/api/workouts/delete/${workoutMock._id}`).set("Authorization", "Bearer token");

    expect(response.status).to.equal(500);
    expect(response.body.message).to.equal(`Could not delete workout.`);
  });
  
  it("Should fetch the top 5 most favourited workouts", async () => {
   findWorkoutStub.returns({
    sort: sinon.stub().returns({
      limit: sinon.stub().returns({
        populate: sinon.stub().returns([
          favouritedWorkoutMock,
          favouritedWorkoutMock,
          favouritedWorkoutMock,
          favouritedWorkoutMock,
          favouritedWorkoutMock
        ])
      })
    })
   });

   const response = await supertest(app).get('/api/workouts/favourites?limit=10');
   expect(response.status).to.be.equal(200);
   expect(response.body).to.be.an('array');
   expect(response.body.length).to.be.equal(5);
   expect(response.body[0].favoritesCount).to.be.greaterThan(0);
  });
});
