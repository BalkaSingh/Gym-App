import { expect } from "chai";
import sinon from "sinon";
import supertest from "supertest";
import { describe, it, beforeEach, afterEach } from "mocha";
import {app} from "../index";
import Exercise from "../models/exercise";
import mongoose from "mongoose";

describe("GET /api/exercises", () => {
  let findStub: sinon.SinonStub;

  beforeEach(() => {
    sinon.stub(mongoose, "connect").resolves();
    findStub = sinon.stub(Exercise, "find");
  });

  afterEach(() => {
    sinon.restore();
  });

  it("Should return all exercises", async () => {
    findStub.resolves([
      { title: "Bench Press", type: "strength", bodyPart: "chest", level: "intermediate" },
      { title: "Running", type: "cardio", bodyPart: "legs", level: "beginner" },
    ]);

    const response = await supertest(app).get("/api/exercises");

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").that.has.length(2);
    expect(response.body[0]).to.have.property("title", "Bench Press");
    expect(response.body[1]).to.have.property("title", "Running");
  });

  it("Should filter exercises by type", async () => {
    findStub.resolves([{ title: "Sprint", type: "cardio", bodyPart: "legs", level: "advanced" }]);

    const response = await supertest(app).get("/api/exercises?type=cardio");

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").that.has.length(1);
    expect(response.body[0]).to.have.property("type", "cardio");
  });

  it("Should return an empty array if no match found", async () => {
    findStub.resolves([]);

    const response = await supertest(app).get("/api/exercises?type=no");

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array");
    expect(response.body).to.be.an("array").that.has.length(0);
  });

  it("Should handle internal server error", async () => {
    const consoleStub = sinon.stub(console, "error").resolves();
    findStub.throws(new Error("Database error"));

    const response = await supertest(app).get("/api/exercises");

    expect(response.status).to.equal(500);
    expect(response.body).to.have.property("message", "internal server error");
    consoleStub.restore();
  });
});
