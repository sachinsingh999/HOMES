require('dotenv').config();
const express = require("express");
const session = require("express-session");
// Prefer environment-provided MongoDB URL, otherwise fall back to localhost for
// development. You can set `MONGO_URL` in your environment to use Atlas.
const DB_PATH = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/Endless";


const storeRouter = require("./routes/storeRouter");
const hostRouter = require("./routes/hostRouter");
const authRouter = require("./routes/authRouter");
const multer=require('multer');

const path = require("path");
const rootDir = require("./utils/pathUtil");
const mongoose = require("mongoose");

const app = express();

const safeDbPath = (() => {
  try {
    const url = new URL(DB_PATH);
    if (url.password) {
      url.password = "****";
    }
    return url.toString();
  } catch (err) {
    return DB_PATH;
  }
})();

/* VIEW */
app.set("view engine", "ejs");
app.set("views", "views");

const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === "image/png" ||
    file.mimetype === "image/jpg" ||
    file.mimetype === "image/jpeg"
  ) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const MulterOption = { storage, fileFilter };

app.use(express.urlencoded({ extended: false }));
app.use(multer(MulterOption).single("photo"));

app.use(express.static(path.join(rootDir, "public")));
app.use("/uploads", express.static(path.join(rootDir, "uploads")));





// Configure session. Use Mongo-backed store only when a Mongo URL is provided.
const sessionOptions = {
  secret: "Sachinsingh",
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60,
    httpOnly: true,
    secure: false
  }
};

// Do not create a Mongo-backed session store here. Creating a MongoStore
// can trigger SRV/DNS lookups which may crash the process if DNS is
// unavailable. Keep the default in-memory store for development. If you
// need persistent sessions, start MongoDB/Atlas and we can configure the
// store after confirming connectivity.
app.use(session(sessionOptions));



/* CUSTOM AUTH MIDDLEWARE */
app.use((req, res, next) => {
  req.isLoggedIn = Boolean(req.session.isLoggedIn);
  next();
});



/* ROUTES */
app.use(authRouter);
app.use(storeRouter);

app.use("/host", (req, res, next) => {
  if (req.isLoggedIn) {
    next();
  } else {
    res.redirect("/login");
  }
});

app.use("/host", hostRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render("500", {
    errorMessages: ["Something went wrong. Please try again."],
  });
});

/* 404 */
app.use((req, res) => {
  res.status(404).sendFile(path.join(rootDir, "views", "404.html"));
});

/* DB */
const PORT = 3000;


console.log('Using MongoDB URL:', safeDbPath);

// Start the server regardless of DB connectivity so UI and routes that don't
// require DB can be accessed for development. Attempt DB connection in the
// background and log success/failure.
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

mongoose.connect(DB_PATH)
  .then(() => {
    console.log("Connected to mongoose");
  })
  .catch(err => {
    console.log("DB error", err);
  });
