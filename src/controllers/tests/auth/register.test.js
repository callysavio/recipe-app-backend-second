// register.test.js
import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import { registerUser } from "../../auth/register.js";
import User from "../../../models/users/user.js";
import { mockRequest, mockResponse } from "../../../utils/mock.js";

// Manually replace User methods with jest.fn()
jest.mock("../../../models/users/user.js", () => {
  return {
    __esModule: true,
    default: {
      findOne: jest.fn(),
      create: jest.fn(),
    },
  };
});

describe("registerUser Controller", () => {
  let req, res;

  beforeEach(() => {
    jest.clearAllMocks();
    res = mockResponse();
  });

  it("should return 409 if email is already in use", async () => {
    req = mockRequest({
      body: { email: "callistusanwara@gmail.com", password: "password123" },
    });

    // ✅ Correct way: use jest.spyOn or directly override
    User.findOne.mockResolvedValueOnce({ email: "callistusanwara@gmail.com" });

    await registerUser(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      message: "Email is already in use.",
    });
  });

  it("should return 400 if required fields are missing", async () => {
    req = mockRequest({
      body: { email: "newuser@example.com" }, // missing password
    });

    User.findOne.mockResolvedValueOnce(null);

    await registerUser(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Missing required fields.",
    });
  });
});
