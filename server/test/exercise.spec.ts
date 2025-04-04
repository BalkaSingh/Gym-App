/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect } from "chai";
import sinon from "sinon";
import supertest from "supertest";
import { describe, it, afterEach } from "mocha";
import {app} from "../index";
import Exercise from "../models/exercise";

describe("GET /api/exercises", () => {
  afterEach(() => {
    sinon.restore();
  });

  it("Should return all exercises", async () => {
    sinon.stub(Exercise, "find").returns({
      skip: sinon.stub().returns({
        limit: sinon.stub().resolves([
          { title: "Bench Press", type: "strength", bodyPart: "chest", level: "intermediate" },
          { title: "Running", type: "cardio", bodyPart: "legs", level: "beginner" },
        ])
      })
    } as never);

    const response = await supertest(app).get("/api/exercises");

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").that.has.length(2);
    expect(response.body[0]).to.have.property("title", "Bench Press");
    expect(response.body[1]).to.have.property("title", "Running");
  });

  it("Should filter exercises by type", async () => {
    sinon.stub(Exercise, "find").returns({
      skip: sinon.stub().returns({
        limit: sinon.stub().resolves([{ title: "Sprint", type: "cardio", bodyPart: "legs", level: "advanced" }])
      })
    } as never);

    const response = await supertest(app).get("/api/exercises?type=cardio");

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").that.has.length(1);
    expect(response.body[0]).to.have.property("type", "cardio");
  });

  it("Should return an empty array if no match found", async () => {
    sinon.stub(Exercise, "find").returns({
      skip: sinon.stub().returns({
        limit: sinon.stub().resolves([])
      })
    } as never);

    const response = await supertest(app).get("/api/exercises?type=no");

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array");
    expect(response.body).to.be.an("array").that.has.length(0);
  });

  it("Should handle internal server error", async () => {
    const consoleStub = sinon.stub(console, "error").resolves();
    sinon.stub(Exercise, "find").returns({
      skip: sinon.stub().returns({
        limit: sinon.stub().throws(new Error("Database error"))
      })
    } as never);

    const response = await supertest(app).get("/api/exercises");

    expect(response.status).to.equal(500);
    expect(response.body).to.have.property("message", "internal server error");
    consoleStub.restore();
  });
});

describe("GET /api/exercises/:id", () => {
  afterEach(() => {
    sinon.restore();
  });
  
  it("Should fetch a workout", async () => {
    sinon.stub(Exercise, 'findById').returns({ 
      title: "Bench Press", 
      type: "strength", 
      bodyPart: "chest", 
      level: "intermediate" 
    } as any);
    const response = await supertest(app).get(`/api/exercises/abc`);
    expect(response.status).to.be.eq(200);
    expect(response.body).to.have.property("title", "Bench Press");
    expect(response.body).to.have.property("type", "strength");
    expect(response.body).to.have.property("bodyPart", "chest");
    expect(response.body).to.have.property("level", "intermediate");
  });

  it("Should return 404 if not found", async () => {
    sinon.stub(Exercise, 'findById').resolves(undefined);
    const response = await supertest(app).get(`/api/exercises/abc`);
    expect(response.status).to.be.eq(404);
    expect(response.body).to.have.property("message", "Exercise not found");
  });
});