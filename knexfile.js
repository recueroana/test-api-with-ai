"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const config = {
    development: {
        client: "pg",
        connection: {
            host: "localhost",
            port: 5432,
            user: "admin",
            password: "password123",
            database: "fintech_api",
        },
        migrations: {
            directory: path_1.default.resolve(__dirname, "src", "shared", "infra", "database", "migrations"),
            extension: "ts",
        },
    },
};
exports.default = config;
