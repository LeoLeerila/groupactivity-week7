const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../app"); // Express app (already connects to DB)
const api = supertest(app);
const User = require("../models/userModel");

const signupUrl = "/api/users/signup"
const loginUrl = "/api/users/login"

//cleanup
beforeEach(async () => {
    await User.deleteMany({});
});

describe("POST /api/users/signup", () => {
    describe("valid payload", () => {
        it("should return json format and http 201", async () => {
            const newUser = {
                name: "kaiffari",
                email: "kaiffari@kaiffari.kaiffari",
                password: "kaiffariKAIFFARI1@"
            }

            await api
                .post(signupUrl)
                .send(newUser)
                .expect(201)
                .expect("Content-Type", /application\/json/);
        });

        it("should save the new user to db", async () => {
            const usersOld = await User.find({})
            const newUser = {
                name: "kaiffari",
                email: "kaiffari@kaiffari.kaiffari",
                password: "kaiffariKAIFFARI1@"
            }

            await api
                .post(signupUrl)
                .send(newUser)
                .expect(201)
                .expect("Content-Type", /application\/json/);

            const usersNew = await User.find({})
            expect(usersNew.length).toEqual(usersOld.length + 1)
        });

        it("should return email and token", async () => {
            const newUser = {
                name: "kaiffari",
                email: "kaiffari@kaiffari.kaiffari",
                password: "kaiffariKAIFFARI1@"
            }

            const response = await api
                .post(signupUrl)
                .send(newUser)
                .expect(201)
                .expect("Content-Type", /application\/json/);

            expect(response.body).toHaveProperty("email")
            expect(response.body).toHaveProperty("token")
        });

        it("should return http 400 for duplicate email", async () => {
            const duplicateUser = {
                name: "kaiffari",
                email: "kaiffari@kaiffari.kaiffari",
                password: "kaiffariKAIFFARI1@"
            }

            await api
                .post(signupUrl)
                .send(duplicateUser)
                .expect(201)
                .expect("Content-Type", /application\/json/);

            await api
                .post(signupUrl)
                .send(duplicateUser)
                .expect(400)
                .expect("Content-Type", /application\/json/);

        });
    });

    describe("invalid payload", () => {
        it("should return json format and http 400", async () => {
            const invalidUser = {
                name: "kaiffari",
                password: "kaiffariKAIFFARI1@"
            }

            await api
                .post(signupUrl)
                .send(invalidUser)
                .expect(400)
                .expect("Content-Type", /application\/json/);
        });

        it("should not save the invalid user to db", async () => {
            const usersOld = await User.find({})
            const invalidUser = {
                name: "kaiffari",
                password: "kaiffariKAIFFARI1@"
            }

            await api
                .post(signupUrl)
                .send(invalidUser)
                .expect(400)
                .expect("Content-Type", /application\/json/);

            const usersNew = await User.find({})
            expect(usersNew.length).toEqual(usersOld.length)
        });
    });
});

describe("POST /api/users/login", () => {

    // Sign up a user before each login test
    beforeEach(async () => {
        await api.post("/api/users/signup").send({
            name: "kaiffari",
            email: "kaiffari@kaiffari.kaiffari",
            password: "kaiffariKAIFFARI1@"
        });
    });

    describe("valid payload", () => {
        it("should return json format and http 201", async () => {
            const userLogin = {
                email: "kaiffari@kaiffari.kaiffari",
                password: "kaiffariKAIFFARI1@"
            }

            await api
                .post(loginUrl)
                .send(userLogin)
                .expect(200)
                .expect("Content-Type", /application\/json/);
        });

        it("should return email and token", async () => {
            const userLogin = {
                email: "kaiffari@kaiffari.kaiffari",
                password: "kaiffariKAIFFARI1@"
            }

            const response = await api
                .post(loginUrl)
                .send(userLogin)
                .expect(200)
                .expect("Content-Type", /application\/json/);

            expect(response.body).toHaveProperty("email")
            expect(response.body).toHaveProperty("token")
        });
    });

    describe("invalid payload", () => {
        it("should return json format and http 400 with incorrect password", async () => {
            const invalidUser = {
                email: "kaiffari@kaiffari.kaiffari",
                password: "1111111111111"
            }

            await api
                .post(signupUrl)
                .send(invalidUser)
                .expect(400)
                .expect("Content-Type", /application\/json/);
        });

        it("should return json format and http 400 with incorrect email", async () => {
            const invalidUser = {
                email: "not@real.email",
                password: "kaiffariKAIFFARI1@"
            }

            await api
                .post(signupUrl)
                .send(invalidUser)
                .expect(400)
                .expect("Content-Type", /application\/json/);
        });
    });
});

// Close DB connection once after all tests
afterAll(async () => {
    await mongoose.connection.close();
});