import { expect } from "chai";
import sinon from "sinon";
import supertest  from "supertest";
import jwt from "jsonwebtoken";
import { describe, it } from "mocha";
import app from "../index";
import User from "../models/user";

describe("POST /auth/register", () => {
  it("Should return 400 if user already exists", async () => {
    sinon.stub(User, "findOne").resolves({ 
      _id: 0, 
      username: "username", 
      password: "password" 
    });
    const response = await supertest(app).post("/auth/register").send({
      username: "username",
      password: "password"
    });
    expect(response.status).to.eq(400);
    expect(response.body.message).to.eq("User already exists");
    sinon.restore();
  });

  it("Should catch internal server error", async () => {
    sinon.stub(User, "findOne").throws(new Error("Data has broken"));
    const response = await supertest(app).post("/auth/register").send({
      username: "username",
      password: "password"
    });
    expect(response.status).to.eq(500);
    expect(response.body.message).to.eq("internal server error");
    sinon.restore();
  });
});