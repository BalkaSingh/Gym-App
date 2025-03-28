import request from "supertest";
import { expect } from "chai";
import sinon from "sinon";
import {app} from "../index";
import User from "../models/user";
import jwt from "jsonwebtoken";
import { GenerateContentResult, GenerativeModel } from "@google/generative-ai";

describe("AI Router Tests", () => {
  let findByIdStub;
  let jwtVerifyStub: sinon.SinonStub;
  let generativeModelStub: sinon.SinonStub;

  beforeEach(() => {
    findByIdStub = sinon.stub(User, "findById");
    jwtVerifyStub = sinon.stub(jwt, "verify");
    generativeModelStub = sinon.stub(GenerativeModel.prototype, "generateContent");
  });

  afterEach(() => {
    sinon.restore();
  });

  it("should return a workout suggestion when user has requests left", async () => {
    const mockUser = {
      _id: "user123",
      aiRequestsLeft: 2,
      save: sinon.stub().resolves(),
    };
    findByIdStub.resolves(mockUser);
    jwtVerifyStub.resolves({userId: "id"});
    // Go to GenerateContentResult (Ctrl+click) and it will show how to have a response which is a EnhancedGenerateContentResponse
    // It is strctured as below in the EnhancedGenerateContentResponse
    const mockGenerateContentResult: GenerateContentResult = {
        response: {
          text: () => "Content generated successfully",
          functionCall: () => undefined,
          functionCalls: () => []
        }
      };  
    generativeModelStub.returns(Promise.resolve(mockGenerateContentResult));

    const res = await request(app)
      .post("/api/ai/ai-suggestions")
      .send({
        goal: "Lose weight",
        difficulty: "Beginner",
        duration: "30 minutes",
        bodyPart: "Legs",
        equipment: "Dumbbells",
        level: "Intermediate",
        type: "Strength training",
      })
      .set("Authorization", "Bearer valid-token");

    expect(res.status).to.equal(200);
    expect(res.body).to.have.property("suggestion");
    expect(res.body).to.have.property("suggestion", "Content generated successfully");
  });

  it("should return 429 if user has no AI requests left", async () => {
    const mockUser = {
      _id: "user123",
      aiRequestsLeft: 0,
      save: sinon.stub().resolves(),
    };
    findByIdStub.resolves(mockUser);
    jwtVerifyStub.resolves({userId: "id"});

    const res = await request(app)
      .post("/api/ai/ai-suggestions")
      .send({
        goal: "Lose weight",
        difficulty: "Beginner",
        duration: "30 minutes",
        bodyPart: "Legs",
        equipment: "Dumbbells",
        level: "Intermediate",
        type: "Strength training",
      })
      .set("Authorization", "Bearer valid-token");

    expect(res.status).to.equal(429);
    expect(res.body.message).to.equal("Daily AI request limit reached. Please try again tomorrow.");
  });

  it("should return 500 on server error", async () => {
    const consoleStub = sinon.stub(console, "error").resolves();
    findByIdStub.rejects(new Error("Database error"));
    jwtVerifyStub.resolves({userId: "id"});

    const res = await request(app)
      .post("/api/ai/ai-suggestions")
      .send({
        goal: "Lose weight",
        difficulty: "Beginner",
        duration: "30 minutes",
        bodyPart: "Legs",
        equipment: "Dumbbells",
        level: "Intermediate",
        type: "Strength training",
      })
      .set("Authorization", "Bearer valid-token");

    expect(res.status).to.equal(500);
    expect(res.body.message).to.equal("internal server error");
    consoleStub.restore();
  });
});
