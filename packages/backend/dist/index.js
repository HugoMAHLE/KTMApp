"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = exports.app = void 0;
require("reflect-metadata");
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const cors_1 = __importDefault(require("cors"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../../../.env') });
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD);
console.log('DB_USERNAME:', process.env.DB_USERNAME);
// Import after dotenv.config() to ensure env vars are loaded
const database_1 = require("./database");
const AppDataSource = (0, database_1.getAppDataSource)();
exports.AppDataSource = AppDataSource;
// Import routes after AppDataSource is created
const auth_1 = __importDefault(require("./routes/auth"));
const organizations_1 = __importDefault(require("./routes/organizations"));
const projects_1 = __importDefault(require("./routes/projects"));
const tasks_1 = __importDefault(require("./routes/tasks"));
const keyTaskMatrix_1 = __importDefault(require("./routes/keyTaskMatrix"));
const sprints_1 = __importDefault(require("./routes/sprints"));
const metrics_1 = __importDefault(require("./routes/metrics"));
const app = (0, express_1.default)();
exports.app = app;
const server = (0, http_1.createServer)(app);
const io = new socket_io_1.Server(server);
// Swagger
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'KTM Web API',
            version: '1.0.0',
            description: 'API for KTM Web application',
        },
        servers: [
            {
                url: `http://localhost:${process.env.PORT || 3000}`,
            },
        ],
    },
    apis: ['./src/routes/*.ts'],
};
const swaggerSpec = (0, swagger_jsdoc_1.default)(swaggerOptions);
app.use('/api-docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swaggerSpec));
const PORT = process.env.PORT || 3000;
// Initialize database
AppDataSource.initialize().then(() => {
    console.log('Database connected');
    // Middleware
    app.use((0, cors_1.default)());
    app.use(express_1.default.json());
    app.use((0, express_rate_limit_1.default)({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100, // limit each IP to 100 requests per windowMs
    }));
    // Routes
    app.use('/auth', auth_1.default);
    app.use('/organizations', organizations_1.default);
    app.use('/projects', projects_1.default);
    app.use('/tasks', tasks_1.default);
    app.use('/key-task-matrix', keyTaskMatrix_1.default);
    app.use('/sprints', sprints_1.default);
    app.use('/metrics', metrics_1.default);
    // Basic route
    app.get('/', (req, res) => {
        res.send('KTM Backend is running!');
    });
    // Socket.IO
    io.on('connection', (socket) => {
        console.log('a user connected');
        socket.on('disconnect', () => {
            console.log('user disconnected');
        });
    });
    server.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}).catch((error) => console.log(error));
