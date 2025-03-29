import request from "supertest";
import { expect } from "chai";
import sinon from "sinon";
import {app} from "../index";
import User from "../models/user";
import { containerClient } from "../index";
import { describe, it, afterEach } from "mocha";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import Workout from "../models/workout";

describe("User API", () => {
    let findOneStub: sinon.SinonStub;
    let updateStub: sinon.SinonStub;
    let findUserByIdStub: sinon.SinonStub;
    let jwtVerifyStub: sinon.SinonStub;
    let findWorkoutByIdStub: sinon.SinonStub;
    let updateWorkoutStub: sinon.SinonStub;

    beforeEach(() => {
        sinon.stub(mongoose, "connect").resolves();
        findOneStub = sinon.stub(User, "findOne");
        updateStub = sinon.stub(User, "findOneAndUpdate");
        sinon.stub(containerClient, "getBlockBlobClient").returns({
            uploadData: sinon.stub().resolves(),
        } as never);
        sinon.stub(bcrypt, "hash").resolves("hashedpassword");
        findUserByIdStub = sinon.stub(User, "findById");
        jwtVerifyStub = sinon.stub(jwt, "verify");
        findWorkoutByIdStub = sinon.stub(Workout, "findById");
        updateWorkoutStub = sinon.stub(Workout, "findOneAndUpdate");
    });

    afterEach(() => {
        sinon.restore();
    });

    it("should return user data on GET /api/user", async () => {
        findOneStub.resolves({ username: "john", imageUrl: "http://example.com/image.jpg" });
        jwtVerifyStub.resolves({userId: "id"});
        findUserByIdStub.resolves({
            _id: "mockUserId",
            username: "john",
        });
        const response = await request(app).get("/api/user").set('Authorization', 'Bearer token').query({ username: "john" });

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property("status", "success");
        expect(response.body.data).to.have.property("username", "john");
        expect(response.body.data).to.have.property("imageUrl", "http://example.com/image.jpg");
    });

    it("should return 400 if username is missing in GET /api/user", async () => {
        jwtVerifyStub.resolves({userId: "id"});
        findUserByIdStub.resolves({
            _id: "mockUserId",
            username: "john",
        });
        const response = (await request(app).get("/api/user").set('Authorization', 'Bearer token'));
        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("message", "Username is required");
    });

    it("should update user profile image on PUT /api/user/upload", async () => {
        updateStub.resolves({ username: "john", imageUrl: "http://example.com/image.jpg" });
        jwtVerifyStub.resolves({userId: "id"});
        findUserByIdStub.resolves({
            _id: "mockUserId",
            username: "john",
        }); 
        const response = await request(app)
            .put("/api/user/upload")
            .field("username", "john")
            .attach("file", Buffer.from("fake image data"), "image.png")
            .set('Authorization' , 'Bearer token');


        expect(response.status).to.equal(200);
        expect(response.body).to.have.property("status", "success");
        expect(response.body).to.have.property("imageUrl");
    });

    it("should return 400 if no file uploaded on PUT /api/user/upload", async () => {
        jwtVerifyStub.resolves({userId: "id"});
        findUserByIdStub.resolves({
            _id: "mockUserId",
            username: "john",
        });
        const response = (await request(app).put("/api/user/upload").send({ username: "john" }).set('Authorization', 'Bearer token'));
        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("message", "No file uploaded");
    });

    it("should update user password on PUT /api/user/password", async () => {
        jwtVerifyStub.resolves({userId: "id"});
        findUserByIdStub.resolves({
            _id: "mockUserId",
            username: "john",
        });
        findOneStub.returns({
            select: sinon.stub().resolves({ 
                username: "john", password: "hashedpassword", save: sinon.stub().resolves() 
            }),
        });
        sinon.stub(bcrypt, "compare").resolves(true);

        const response = await request(app)
            .put("/api/user/password")
            .send({ username: "john", oldPassword: "oldpass", newPassword: "newpass" })
            .set('Authorization', 'Bearer token');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property("status", "success");
        expect(response.body).to.have.property("message", "Password updated successfully");
    });

    it("should return 400 if old password is incorrect on PUT /api/user/password", async () => {
        jwtVerifyStub.resolves({userId: "id"});
        findUserByIdStub.resolves({
            _id: "mockUserId",
            username: "john",
        });
        findOneStub.returns({
            select: sinon.stub().resolves({ 
                username: "john", password: "hashedpassword", save: sinon.stub().resolves() 
            }),
        });
        sinon.stub(bcrypt, "compare").resolves(false);

        const response = await request(app)
            .put("/api/user/password")
            .send({ username: "john", oldPassword: "wrongpass", newPassword: "newpass" })
            .set('Authorization', 'Bearer token');

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("message", "Incorrect old password");
    });
    // Add seperate describe inside because these routes are way more complicated to test :( 
    describe("Favorite Workouts", () => {
        it("should favorite a workout on POST /api/user/favorite", async () => {
            const mockUser = {
                _id: "userId",
                favoriteWorkouts: [],
                save: sinon.stub().resolves()
            };
            const mockWorkout = {
                _id: "workoutId",
                favoritesCount: 0,
                populate: sinon.stub().returnsThis(),
                user: { _id: "userId2" },
                save: sinon.stub().resolves()
            };
            
            jwtVerifyStub.resolves({ userId: "userId" });
            findUserByIdStub.resolves(mockUser);
            // Have to return the stub seperately because in the mock the resolve would do it first which does not work
            findWorkoutByIdStub.returns({
                populate: sinon.stub().resolves(mockWorkout)
            });
            // Had to do update resolves, otherwise it causes issues
            updateStub.resolves(mockUser);
            updateWorkoutStub.resolves(mockWorkout);

            const response = await request(app)
                .post("/api/user/favorite")
                .send({ workoutId: "workoutId" })
                .set('Authorization', 'Bearer token');

            expect(response.status).to.equal(200);
            expect(response.body.status).to.equal("success");
            expect(response.body.message).to.equal("Workout favorited");
        });

        it("should unfavorite a workout on POST /api/user/favorite if already favorited", async () => {
            const mockUser = {
                _id: "userId",
                favoriteWorkouts: ["workoutId"],
                save: sinon.stub().resolves()
            };
            const mockWorkout = {
                _id: "workoutId",
                favoritesCount: 1,
                populate: sinon.stub().returnsThis(),
                user: { _id: "userId2" },
                save: sinon.stub().resolves()
            };
            
            jwtVerifyStub.resolves({ userId: "userId" });
            findUserByIdStub.resolves(mockUser);
            // same as above
            findWorkoutByIdStub.returns({
                populate: sinon.stub().resolves(mockWorkout)
            });
            updateStub.resolves(mockUser);
            updateWorkoutStub.resolves(mockWorkout);

            const response = await request(app)
                .post("/api/user/favorite")
                .send({ workoutId: "workoutId" })
                .set('Authorization', 'Bearer token');

            expect(response.status).to.equal(200);
            expect(response.body.status).to.equal("success");
            expect(response.body.message).to.equal("Workout unfavorited");
        });

        it("should return 400 if workoutId is missing on POST /api/user/favorite", async () => {
            jwtVerifyStub.resolves({ userId: "userId" });
            findUserByIdStub.resolves({ _id: "userId" });

            const response = await request(app)
                .post("/api/user/favorite")
                .send({})
                .set('Authorization', 'Bearer token');

            expect(response.status).to.equal(400);
            expect(response.body.message).to.equal("Workout ID is required");
        });

        it("should return 401 if user not found on POST /api/user/favorite", async () => {
            jwtVerifyStub.resolves({ userId: "userId" });
            findUserByIdStub.resolves(null);

            const response = await request(app)
                .post("/api/user/favorite")
                .send({ workoutId: "workoutId" })
                .set('Authorization', 'Bearer token');

            expect(response.status).to.equal(401);
            expect(response.body.message).to.equal("User not found or does not exist");
        });

        it("should return 404 if workout not found on POST /api/user/favorite", async () => {
            jwtVerifyStub.resolves({ userId: "userId" });
            findUserByIdStub.resolves({ _id: "userId" });
            findWorkoutByIdStub.returns({
                populate: sinon.stub().resolves(null)
            });

            const response = await request(app)
                .post("/api/user/favorite")
                .send({ workoutId: "workoutId" })
                .set('Authorization', 'Bearer token');

            expect(response.status).to.equal(404);
            expect(response.body.message).to.equal("Workout not found");
        });

        it("should return favorite workouts on GET /api/user/favorites", async () => {
            const mockWorkout = {
                _id: "workout1",
                name: "Test Workout",
                user: { _id: "userId2"}
            };
            
            const mockUser = {
                _id: "userId",
                favoriteWorkouts: [mockWorkout]
            };
            
            jwtVerifyStub.resolves({ userId: "userId" });
            findUserByIdStub.returns({
                populate: sinon.stub().resolves(mockUser)
            });
            findUserByIdStub.returns({
                populate: sinon.stub().resolves({ favoriteWorkouts: [mockWorkout] })
            });

            const response = await request(app)
                .get("/api/user/favorites")
                .set('Authorization', 'Bearer token');

            expect(response.status).to.equal(200);
            expect(response.body.data[0]._id).to.equal("workout1");
        });

        it("should return 401 if user not found on GET /api/user/favorites", async () => {
            jwtVerifyStub.resolves({ userId: "userId" });
            findUserByIdStub.resolves(null);

            const response = await request(app)
                .get("/api/user/favorites")
                .set('Authorization', 'Bearer token');

            expect(response.status).to.equal(401);
            expect(response.body.message).to.equal("User not found or does not exist");
        });
    });
});
