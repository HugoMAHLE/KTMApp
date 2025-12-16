"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = exports.getAppDataSource = void 0;
const typeorm_1 = require("typeorm");
const User_1 = require("./entities/User");
const Organization_1 = require("./entities/Organization");
const Project_1 = require("./entities/Project");
const Task_1 = require("./entities/Task");
const Sprint_1 = require("./entities/Sprint");
let _appDataSource = null;
const getAppDataSource = () => {
    if (!_appDataSource) {
        _appDataSource = new typeorm_1.DataSource({
            type: 'postgres',
            host: process.env.DB_HOST,
            port: parseInt(process.env.DB_PORT || '5432'),
            username: process.env.DB_USERNAME,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_DATABASE,
            synchronize: false, // Set to false in production
            logging: false,
            entities: [User_1.User, Organization_1.Organization, Project_1.Project, Task_1.Task, Sprint_1.Sprint],
            migrations: ['src/migrations/**/*.ts'],
            subscribers: ['src/subscribers/**/*.ts'],
        });
    }
    return _appDataSource;
};
exports.getAppDataSource = getAppDataSource;
exports.AppDataSource = (0, exports.getAppDataSource)();
