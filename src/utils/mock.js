// src/utils/mock.js
import { jest } from "@jest/globals";

export const mockRequest = (body = {}, params = {}) => ({
  body,
  params,
});

export const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};
