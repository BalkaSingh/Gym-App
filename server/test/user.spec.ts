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

describe("User API", () => {
    let findOneStub: sinon.SinonStub;
    let updateStub: sinon.SinonStub;
    let findUserByIdStub: sinon.SinonStub;
    let jwtVerifyStub: sinon.SinonStub;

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
});
