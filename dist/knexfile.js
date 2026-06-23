"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const config = {
    development: {
        client: "pg",
        connection: {
            host: process.env.DB_HOST || "localhost",
            port: Number(process.env.DB_PORT || 5432),
            user: process.env.DB_USER || "admin",
            password: process.env.DB_PASSWORD || "password123",
            database: process.env.DB_NAME || "fintech_api",
        },
        migrations: {
            directory: path_1.default.resolve(__dirname, "src", "shared", "infra", "database", "migrations"),
            extension: "ts",
        },
    },
};
exports.default = config;
