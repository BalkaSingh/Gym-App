/* eslint-disable @typescript-eslint/no-explicit-any */

import { expect } from "chai";
import sinon from "sinon";
import supertest  from "supertest";
import { describe, it } from "mocha";
import {app} from "../index";
import User from "../models/user";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

describe("POST /auth/register", () => {
  it("Should return 400 if user already exists", async () => {
    sinon.stub(User, "findOne").resolves({ 
      _id: 0, 
      username: "username", 
      password: "password",
      email: "email"
    });
    const response = await supertest(app).post("/auth/register").send({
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
    const response = await supertest(app).post("/auth/register").send({
      username: "username",
      password: "password",
      email: "email"
    });
    expect(response.status).to.eq(500);
    expect(response.body.message).to.eq("internal server error");
    sinon.restore();
  });

  it("Should register user properly", async () => {
    sinon.stub(bcrypt, "genSalt").resolves("salt");
    sinon.stub(bcrypt, "hash").resolves("hashed")
    sinon.stub(User, "findOne").resolves(null);
    sinon.stub(User, "create").resolves({
      id: '12345',
      username: 'username',
      password: 'hashed'
    } as any);
    const response = await supertest(app).post("/auth/register").send({
      username: "username",
      password: "password",
      email: "email"
    });
    expect(response.status).to.be.equal(201);
    expect(response.body.data.user).to.haveOwnProperty("username", "username");
    sinon.restore();
  });
});

describe("POST /auth/signin", () => {
  it("Should return 400 cause user not found", async () => {
    sinon.stub(User, "findOne").returns({
      select: sinon.stub().returns(Promise.resolve(undefined))
    } as any);
    const response = await supertest(app).post("/auth/signin").send({
      username: "no-exist",
      password: "password",
      email: "email"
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
      select: sinon.stub().returns(Promise.resolve(user))
    } as any);
    const response = await supertest(app).post("/auth/signin").send({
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
    const response = await supertest(app).post("/auth/signin").send({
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
      password: 'password'
    }
    sinon.stub(jwt, "sign").resolves("token");
    sinon.stub(bcrypt, "compare").resolves(true);
    sinon.stub(User, "findOne").returns({
      select: sinon.stub().resolves(user)
    } as any);
    const response = await supertest(app).post("/auth/signin").send({
      username: "username",
      password: "password"
    });
    expect(response.status).to.be.equal(200);
    expect(response.body).to.haveOwnProperty("token");
    expect(response.body.data.user).to.haveOwnProperty("username");
    sinon.restore();
  });
});