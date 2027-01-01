
const swaggerAutogen = require("swagger-autogen")();

const doc = {
    info: {
        title: "PhonePay API",
        description: "PhonePay Backend API Documentation",
        version: "1.0.0"
    },
    host: "localhost:3000",
    schemes: ["http"],

    securityDefinitions: {
        Bearer: {
            type: "apiKey",
            name: "Authorization",
            in: "header",
            description: "Enter Bearer followed by your JWT token"
        }
    }
};

const outputFile = "./swagger-output.json";
const endpointsFiles = ["./server.js", "./src/app.js"];

swaggerAutogen(outputFile, endpointsFiles, doc);
