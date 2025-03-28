/* eslint-disable @typescript-eslint/no-explicit-any */

import { expect } from "chai";
import sinon from "sinon";
import supertest  from "supertest";
import { describe, it } from "mocha";
import {app, transport} from "../index";
import User from "../models/user";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt, { TokenExpiredError } from "jsonwebtoken";
import VerifCode from "../models/VerifCode";

describe("POST /api/auth/register", () => {
  it("Should return 400 if user already exists", async () => {
    sinon.stub(User, "findOne").resolves({ 
      _id: 0, 
      username: "username", 
      password: "password",
      email: "email"
    });
    const response = await supertest(app).post("/api/auth/register").send({
      username: "username",
      password: "password",
      email: "email"
    });
    expect(response.status).to.eq(400);
    expect(response.body.message).to.eq("User with username or email already exists");
    sinon.restore();
  });

  it("Should catch internal server error", async () => {
    sinon.stub(console, "error");
    sinon.stub(User, "findOne").throwsException(new Error("Data has broken"));
    const response = await supertest(app).post("/api/auth/register").send({
      username: "username",
      password: "password",
      email: "email"
    });
    expect(response.status).to.eq(500);
    expect(response.body.message).to.eq("internal server error");
    sinon.restore();
  });

  it("Should register user properly", async () => {
    const user = { id: '12345', username: 'username', password: 'hashed', save: sinon.stub().resolves() };
    sinon.stub(bcrypt, "genSalt").resolves("salt");
    sinon.stub(bcrypt, "hash").resolves("hashed")
    sinon.stub(User, "findOne").resolves(null);
    sinon.stub(User, "create").resolves(user as any);
    const response = await supertest(app).post("/api/auth/register").send({
      username: "username",
      password: "password",
      email: "email"
    });
    expect(response.status).to.be.equal(201);
    expect(response.body.data.user).to.haveOwnProperty("username", "username");
    sinon.assert.calledOnce(user.save);
    sinon.restore();
  });
});

describe("POST /api/auth/signin", () => {
  it("Should return 400 cause user not found", async () => {
    sinon.stub(User, "findOne").returns({
      select: sinon.stub().returns({
        populate: sinon.stub().returns(null)
      })
    } as any);
    const response = await supertest(app).post("/api/auth/signin").send({
      username: "no-exist",
      password: "password",
      email: "email",
    });
    expect(response.status).to.eq(400);
    expect(response.body.message).to.eq("Invalid username or password");
    sinon.restore();
  });

  it("Should return 400 cause password is wrong", async () => {
    const user = {
      _id: new mongoose.Types.ObjectId(),
      username: "exists",
      password: "correct-password"
    };
    sinon.stub(bcrypt, "compare").resolves(false);
    sinon.stub(User, "findOne").returns({
      select: sinon.stub().returns({
        populate: sinon.stub().returns(user)
      })
    } as any);
    const response = await supertest(app).post("/api/auth/signin").send({
      username: "exists",
      password: "wrong-password"
    });
    expect(response.status).to.eq(400);
    expect(response.body.message).to.eq("Invalid username or password");
    sinon.restore();
  });

  it("Should catch internal server errors", async () => {
    sinon.stub(console, "error");    
    sinon.stub(User, "findOne").throws(new Error("Database broke"));
    const response = await supertest(app).post("/api/auth/signin").send({
      username: "exists",
      password: "wrong-password"
    });
    expect(response.status).to.eq(500);
    expect(response.body.message).to.eq("internal server error");
    sinon.restore();
  });

  it("Should signin user properly", async () => {
    const user = {
      id: '12345',
      username: 'username',
      password: 'password',
      save: sinon.stub().resolves(),
    }
    sinon.stub(jwt, "sign").resolves("token");
    sinon.stub(bcrypt, "compare").resolves(true);
    sinon.stub(User, "findOne").returns({
      select: sinon.stub().returns({
        populate: sinon.stub().returns(user)
      })
    } as any);
    const response = await supertest(app).post("/api/auth/signin").send({
      username: "username",
      password: "password"
    });
    expect(response.status).to.be.equal(200);
    expect(response.body).to.haveOwnProperty("accessToken");
    expect(response.body).to.haveOwnProperty("refreshToken");
    expect(response.body.data.user).to.haveOwnProperty("username");
    sinon.restore();
  });
});

describe("POST /generate-email-verification-code", () => {
  afterEach(() => {
    sinon.restore();
  })

  it("Should return 400 if email is not present", async () => {
    const response = await supertest(app).post("/api/auth/generate-email-verification-code");
    expect(response.status).to.eq(400);
    expect(response.body.message).to.eq("Email is required");
  });

  it("Should return 400 if email or username is already taken", async () => {
    sinon.stub(User, "findOne").resolves({});
    const response = await supertest(app)
      .post("/api/auth/generate-email-verification-code")
      .send({ email: "email", username: "username" });
    expect(response.status).to.eq(400);
    expect(response.body.message).to.eq("Username or email is already taken");
  });

  it("Should create verifification code if email doesn't have one, and sends email", async () => {
    sinon.stub(User, "findOne").resolves(undefined);
    sinon.stub(VerifCode, "findOne").resolves(undefined);
    const c = sinon.stub(VerifCode, "create").resolves({ code: 1234, email: "email", expiry: new Date() } as any);
    const e = sinon.stub(transport, "sendMail").resolves();
    const response = await supertest(app)
      .post("/api/auth/generate-email-verification-code")
      .send({ email: "email", username: "username" });
    expect(response.status).to.eq(200);
    expect(response.body.message).to.eq("email has been sent");
    sinon.assert.calledOnce(c);
    sinon.assert.calledOnce(e);
  });

  it("Should update verifification code if email has one, and sends email", async () => {
    sinon.stub(User, "findOne").resolves(undefined);
    sinon.stub(VerifCode, "findOne").resolves({});
    const c = sinon.stub(VerifCode, "updateOne").resolves();
    const e = sinon.stub(transport, "sendMail").resolves();
    const response = await supertest(app)
      .post("/api/auth/generate-email-verification-code")
      .send({ email: "email", username: "username" });
    expect(response.status).to.eq(200);
    expect(response.body.message).to.eq("email has been sent");
    sinon.assert.calledOnce(c);
    sinon.assert.calledOnce(e);
  });
});

describe("POST /verify-email-verification-code", () => {
  afterEach(() => {
    sinon.restore();
  });

  it("Should return 400 if email or code is missing", async () => {
    const response = await supertest(app).post("/api/auth/verify-email-verification-code");
    expect(response.status).to.eq(400);
    expect(response.body.message).to.eq("Missing email or code");
  });

  it("Should return 404 if email has no verification code", async () => {
    sinon.stub(VerifCode, "findOne").resolves(null);
    const response = await supertest(app)
      .post("/api/auth/verify-email-verification-code")
      .send({ email: "email", code: 4044 });
    expect(response.status).to.eq(404);
    expect(response.body.message).to.eq("No code available for email email");
  });

  it("Should return 401 if verification code is expired and deletes the code", async () => {
    sinon.stub(VerifCode, "findOne").resolves({ expiry: new Date() });
    const c = sinon.stub(VerifCode, "findByIdAndDelete").resolves();
    const response = await supertest(app)
      .post("/api/auth/verify-email-verification-code")
      .send({ email: "email", code: 4044 });
    expect(response.status).to.eq(401);
    expect(response.body.message).to.eq("Verification code is expired");
    sinon.assert.calledOnce(c);
  });

  it("Should return 400 if code is wrong", async () => {
    const date = new Date();
    sinon.stub(VerifCode, "findOne").resolves({ code: 3, expiry: new Date(date.getTime() + 60 * 60 * 1000) });
    const response = await supertest(app)
      .post("/api/auth/verify-email-verification-code")
      .send({ email: "email", code: 4044 });
    expect(response.status).to.eq(400);
    expect(response.body.message).to.eq("Verification code is not valid");
  });

  it("Should validate an email", async () => {
    const date = new Date();
    sinon.stub(VerifCode, "findOne").resolves({ code: 4044, expiry: new Date(date.getTime() + 60 * 60 * 1000) });
    const c = sinon.stub(VerifCode, "findByIdAndDelete").resolves();
    const response = await supertest(app)
      .post("/api/auth/verify-email-verification-code")
      .send({ email: "email", code: 4044 });
    expect(response.status).to.eq(200);
    expect(response.body.message).to.eq("email validation was successful");
    sinon.assert.calledOnce(c);
  });
});

describe("POST reset-password-email", () => {
  afterEach(() => {
    sinon.restore();
  });

  it("Should return 400 if email is missing", async () => {
    const response = await supertest(app).post("/api/auth/reset-password-email");
    expect(response.status).to.eq(400);
    expect(response.body.message).to.eq("Email is required");
  });

  it("Should return 404 if email is not found", async () => {
    sinon.stub(User, "findOne").resolves(null);
    const response = await supertest(app)
      .post("/api/auth/reset-password-email")
      .send({ email: "email" });
    expect(response.status).to.eq(404);
    expect(response.body.message).to.eq("Email not found");
  });

  it("Should send email link", async () => {
    sinon.stub(User, "findOne").resolves({});
    sinon.stub(jwt, "sign").resolves("token");
    const e = sinon.stub(transport, "sendMail").resolves();
    const response = await supertest(app)
      .post("/api/auth/reset-password-email")
      .send({ email: "email" });
    expect(response.status).to.eq(200);
    expect(response.body.message).to.eq("Sent password reset email");
    sinon.assert.calledOnce(e);
  });
});

describe("POST reset-password-page", async () => {
  afterEach(() => {
    sinon.restore();
  })
  it("Should return 400 if token or new password is missing", async () => {
    const response = await supertest(app).post("/api/auth/reset-password-page");
    expect(response.status).to.eq(400);
    expect(response.body.message).to.eq("Missing token or new password");
  });

  it("Should return 401 if token is not valid", async () => {
    sinon.stub(jwt, "verify").returns(undefined);
    const response = await supertest(app).
      post("/api/auth/reset-password-page").
      send({ newPassword: "np", token: "token" });
    expect(response.status).to.eq(401);
    expect(response.body.message).to.eq("Invalid token");
  });

  it("Should return 401 if token is expired", async () => {
    sinon.stub(jwt, "verify").throws(new TokenExpiredError("jwt expired", new Date()));
    const response = await supertest(app).
      post("/api/auth/reset-password-page").
      send({ newPassword: "np", token: "token" });
    expect(response.status).to.eq(401);
    expect(response.body.message).to.eq("Password reset session expired, please get another link");
  });

  it("Should return 404 if user is not found", async () => {
    sinon.stub(jwt, "verify").returns({ userId: "abc123" } as any);
    sinon.stub(User, "findById").resolves(null);
    const response = await supertest(app)
      .post("/api/auth/reset-password-page")
      .send({ newPassword: "np", token: "validToken" });
    expect(response.status).to.eq(404);
    expect(response.body.message).to.eq("User not found");
  });

  it("Should reset the password", async () => {
    const user = { id: "userId", password: "oldPassword", save: sinon.stub().resolves() };
    sinon.stub(jwt, "verify").returns({ userId: user.id} as any);
    sinon.stub(User, "findById").resolves(user);
    const response = await supertest(app)
      .post("/api/auth/reset-password-page")
      .send({ newPassword: "newSecurePassword", token: "validToken" });
    expect(response.status).to.eq(200);
    expect(response.body.message).to.eq("password reset was successful");
    sinon.assert.calledOnce(user.save);
  });
});