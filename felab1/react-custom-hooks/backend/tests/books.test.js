const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../app"); // Express app (already connects to DB)
const api = supertest(app);
const User = require("../models/userModel");
const Book = require("../models/bookModel");

const signupUrl = "/api/users/signup"
const bookUrl = "/api/books/"

const bookSeed = [
    {
        title: "The Communist Manifesto",
        author: "Karl Marx, Friedrich Engels",
        isbn: "1234"
    },
    {
        title: "Das Kapital",
        author: "Karl Marx",
        isbn: "1235"
    }
]

// read all books from the DB
const booksInDb = async () => {
    const allBooks = await Book.find({});
    return allBooks.map((b) => b.toJSON());
};

// get test user token
let token
beforeAll(async () => {
    await User.deleteMany({})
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

    token = response.body.token
});

describe("Book routes", () => {
    //cleanup
    beforeEach(async () => {
        await Book.deleteMany({});
        await Promise.all(
            bookSeed.map((book) =>
                api
                    .post(bookUrl)
                    .set("Authorization", "Bearer " + token)
                    .send(book)
            )
        );
    });

    describe("No Auth", () => {
        describe("GET /api/books", () => {
            it("should return json format and http 200", async () => {
                await api
                    .get(bookUrl)
                    .expect(200)
                    .expect("Content-Type", /application\/json/);
            });

            it("should return all books set in bookSeed", async () => {
                const response = await api
                    .get(bookUrl)
                    .expect(200)
                    .expect("Content-Type", /application\/json/);

                expect(response.body).toHaveLength(bookSeed.length)
            });
        });

        describe("GET /api/books/:bookId", () => {
            it("should return json format and http 200", async () => {
                const books = await booksInDb()

                await api
                    .get(bookUrl + books[0].id)
                    .expect(200)
                    .expect("Content-Type", /application\/json/);
            });

            it("should return book set in bookSeed", async () => {
                const books = await booksInDb()

                const response = await api
                    .get(bookUrl + books[0].id)
                    .expect(200)
                    .expect("Content-Type", /application\/json/);

                expect(response.body.title).toBe(bookSeed[0].title)
            });

            it("should return 404 for invalid id", async () => {
                await api
                    .get(bookUrl + "1234")
                    .expect(404)
                    .expect("Content-Type", /application\/json/);
            });
        });
    });

    describe("Auth", () => {
        describe("POST /api/books", () => {
            describe("valid payload", () => {
                it("should return json format and http 201", async () => {
                    const newBook = {
                        title: "An American Life",
                        author: "Ronald Reagan",
                        isbn: "1236"
                    }

                    await api
                        .post(bookUrl)
                        .set("Authorization", "Bearer " + token)
                        .send(newBook)
                        .expect(201)
                        .expect("Content-Type", /application\/json/);
                });

                it("should save the new book to db", async () => {
                    const booksOld = await booksInDb()
                    const newBook = {
                        title: "An American Life",
                        author: "Ronald Reagan",
                        isbn: "1236"
                    }

                    await api
                        .post(bookUrl)
                        .set("Authorization", "Bearer " + token)
                        .send(newBook)
                        .expect(201)
                        .expect("Content-Type", /application\/json/);

                    const booksNew = await booksInDb()
                    expect(booksNew).toHaveLength(booksOld.length + 1)
                });
            });

            describe("invalid payload", () => {
                it("should return http 401 without token", async () => {
                    const newBook = {
                        title: "An American Life",
                        author: "Ronald Reagan",
                        isbn: "1236"
                    }

                    await api
                        .post(bookUrl)
                        .send(newBook)
                        .expect(401)
                        .expect("Content-Type", /application\/json/);
                });

                it("should return http 500 with missing parameters", async () => {
                    const newBook = {
                        title: "An American Life",
                        author: "Ronald Reagan",
                    }

                    await api
                        .post(bookUrl)
                        .set("Authorization", "Bearer " + token)
                        .send(newBook)
                        .expect(500)
                        .expect("Content-Type", /application\/json/);
                });
            });
        });

        describe("PUT /api/books/:bookId", () => {
            describe("valid payload", () => {
                it("should return json format and http 201", async () => {
                    const newBook = {
                        title: "An American Life",
                        author: "Ronald Reagan",
                        isbn: "1236"
                    }

                    await api
                        .post(bookUrl)
                        .set("Authorization", "Bearer " + token)
                        .send(newBook)
                        .expect(201)
                        .expect("Content-Type", /application\/json/);
                });

                it("should save the new book to db", async () => {
                    const booksOld = await booksInDb()
                    const newBook = {
                        title: "An American Life",
                        author: "Ronald Reagan",
                        isbn: "1236"
                    }

                    await api
                        .post(bookUrl)
                        .set("Authorization", "Bearer " + token)
                        .send(newBook)
                        .expect(201)
                        .expect("Content-Type", /application\/json/);

                    const booksNew = await booksInDb()
                    expect(booksNew).toHaveLength(booksOld.length + 1)
                });
            });

            describe("invalid payload", () => {
                it("should return http 401 without token", async () => {
                    const newBook = {
                        title: "An American Life",
                        author: "Ronald Reagan",
                        isbn: "1236"
                    }

                    await api
                        .post(bookUrl)
                        .send(newBook)
                        .expect(401)
                        .expect("Content-Type", /application\/json/);
                });

                it("should return http 500 with missing parameters", async () => {
                    const newBook = {
                        title: "An American Life",
                        author: "Ronald Reagan",
                    }

                    await api
                        .post(bookUrl)
                        .set("Authorization", "Bearer " + token)
                        .send(newBook)
                        .expect(500)
                        .expect("Content-Type", /application\/json/);
                });
            });
        });

        describe("DELETE /api/books/:bookId", () => {
            describe("valid payload", () => {
                it("should delete the book and return http 204", async () => {
                    const booksAtStart = await booksInDb();
                    const bookToDelete = booksAtStart[0];

                    await api
                        .delete(bookUrl + bookToDelete.id)
                        .set("Authorization", "Bearer " + token)
                        .expect(204);

                    const booksAtEnd = await booksInDb();
                    expect(booksAtEnd).toHaveLength(booksAtStart.length - 1);
                    expect(booksAtEnd.map((b) => b.title)).not.toContain(
                        bookToDelete.title
                    );
                });
            });

            describe("invalid payload", () => {
                it("should return http 404 with invalid id", async () => {
                    await api
                        .delete(bookUrl + "1234")
                        .set("Authorization", "Bearer " + token)
                        .expect(404);
                });

                it("should return http 401 without token", async () => {
                    const book = await Book.findOne();
                    await api
                        .delete(`/api/books/${book._id}`)
                        .expect(401);
                });
            });
        });
    });
});

// Close DB connection once after all tests
afterAll(async () => {
    await mongoose.connection.close();
});