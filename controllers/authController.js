const { check } = require("express-validator");
const { validationResult } = require("express-validator");
const User = require("../models/user");
const bcrypt = require("bcryptjs");



exports.getLogin = (req, res) => {
  res.render("auth/login", {
    isLoggedIn: false,
    errorMessages: [],   // 👈 ADD THIS
    oldInput: {} ,
    user:{}
  });
};
exports.postLogin = async(req, res, next) => {
  // res.cookie("isLoggedIn", true);
  const {email,password}=req.body;

  try {
    const user=await User.findOne({email});
    const passwordMatches = user && password ? await bcrypt.compare(password, user.password) : false;

    if(!passwordMatches){
      return res.status(422).render("auth/login", {
        isLoggedIn: false,
        errorMessages: ["Invalid email or password"],
        oldInput: {email},
        user:{}
      });
    }
     
    req.session.isLoggedIn = true;
    req.session.user=user;
    await req.session.save();
    res.redirect("/");
  } catch (err) {
    next(err);
  }
};



exports.postLogout = (req, res, next) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
};



exports.postSignup = [

  check("firstName")
  .trim()
  .isLength({ min: 2 })
  .withMessage("First name should be at least 2 characters long")
  .matches(/^[A-Za-z]+$/)
  .withMessage("Only alphabets are allowed"),

  check("lastName")
  .trim()
  .matches(/^[A-Za-z]*$/)
  .withMessage("Only alphabets are allowed"),

  check('email')
  .isEmail()
  .withMessage("Enter valid email")
  .normalizeEmail(),

  check('password')
  .isLength({ min: 8 })
  .withMessage("Password must be at least 8 characters long")
  .matches(/[A-Z]/)
  .withMessage("Password must contain at least one uppercase letter")
  .matches(/[a-z]/)
  .withMessage("Password must contain at least one lowercase letter")
  .matches(/[0-9]/)
  .withMessage("Password must contain at least one number")
  .matches(/[@$!%*?&]/)
  .withMessage("Password must contain at least one special character")
  .trim(),

  check('confirmPassword')
  .trim()
   .custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error("Passwords do not match");
    }
    return true;
  }),

  check('userType')
  .notEmpty()
  .isIn(['guest','host'])
  .withMessage('Invalid user'),


  check('terms')
  .equals("on")
  .withMessage("You must accept terms & conditions"),
  (req, res, next) => {

  const { firstName, lastName, email, password, userType } = req.body;

  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(422).render("auth/signup", {
      
      isLoggedIn: false,

      // extract only messages
      errorMessages: errors.array().map(err => err.msg),

      // to refill form
      oldInput: {
        firstName,
        lastName,
        email,
        password,
        userType
      },
      user:{}
    });

  }

  // encrypting
  bcrypt.hash(password, 12)
  .then(hashedPassword => {

    const user = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      userType
    });

    return user.save();
  })
  .then(() => {


    res.redirect("/login");
  })
  .catch(err => {

    return res.status(422).render("auth/signup", {
     
      isLoggedIn: false,
      errorMessages: [err.code === 11000 ? "Email already exists" : "Unable to create account"],
      oldInput: { firstName,lastName,email,userType
      },
      user:{}
    });

  });

}]




exports.getSignup = (req, res) => {
  res.render("auth/signup", {
    isLoggedIn: false,
      oldInput: {},
       errorMessages: [],   
       user:{}
  });
};
