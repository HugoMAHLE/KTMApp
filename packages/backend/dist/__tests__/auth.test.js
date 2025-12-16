"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const index_1 = require("../index"); // Need to export app
describe('Auth Routes', () => {
    it('should register a new user', async () => {
        const response = await (0, supertest_1.default)(index_1.app)
            .post('/auth/register')
            .send({
            email: 'test@example.com',
            password: 'password123',
        });
        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('accessToken');
    });
});
