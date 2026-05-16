const Home = require("../models/home");
const Booking = require("../models/booking");

exports.getAddHome = (req, res) => {
  res.render("host/edit-home", {
    pageTitle: "Add Home",
    editing: false,
    isLoggedIn:req.isLoggedIn,
          user:req.session.user

  });
};
exports.getEditHome = (req, res, next) => {
  const homeId = req.params.homeId;
  const editing = req.query.editing === "true";
  Home.findOne({ _id: homeId, host: req.session.user._id }).then((home) => {
    if (!home) {
      return res.redirect("/host/host-home");
    }

    res.render("host/edit-home", {
      home: home,
          isLoggedIn:req.isLoggedIn,


      pageTitle: "Add Home",
      editing: editing,
      user:req.session.user
    });
  }).catch(next);
};

exports.postAddHome = (req, res, next) => {
  const { houseName, rating, rate, location } = req.body;

  if (!req.file) {
    console.log("No image provided");
    return res.status(422).redirect("/host/host-home");
  }

  const photo = req.file.path; // save filename only

  const home = new Home({
    houseName,
    rating,
    rate,
    location,
    photo,
    host: req.session.user._id
  });

  home
    .save()
    .then(() => {
      console.log("Home Added Successfully");
        console.log(photo)


      res.redirect("/host/host-home");
    })
    .catch(err => {
      console.log("Error while adding home:", err);
      next(err);
    });
};


exports.postEditHome = async (req, res, next) => {
  const { id, houseName, rating, rate, location } = req.body;

  try {
    const home = await Home.findOne({ _id: id, host: req.session.user._id });
    if (!home) {
      return res.redirect("/host/host-home");
    }

    home.houseName = houseName;
    home.rating = rating;
    home.rate = rate;
    home.location = location;

    if(req.file){
      home.photo=req.file.path;
    }

    await home.save();
    res.redirect("/host/host-home");
  } catch (err) {
    next(err);
  }
};

exports.getHostHomes = (req, res, next) => {
  Home.find({ host: req.session.user._id }).then((reghouse) => {
    const cleaned = Array.isArray(reghouse) ? reghouse.filter(Boolean) : [];
    res.render("host/host-home", {
      reghouse: cleaned,
          isLoggedIn:req.isLoggedIn,

                user:req.session.user


    });
  }).catch(next);
};

exports.postDeleteHome = (req, res, next) => {
  const homeId = req.params.homeId;
  Home.findOneAndDelete({ _id: homeId, host: req.session.user._id }).then(()=>{
        res.redirect("/host/host-home");

  }).catch(next);

};




exports.getHostBookings = async (req, res) => {
  if (!req.isLoggedIn) {
    return res.redirect("/login");
  }

  const hostId = req.session.user._id;

  const bookings = await Booking.find({
    host: hostId
  })
  .populate("user")   // guest details
  .populate("home"); // home details

  res.render("host/bookings", {
    bookings: bookings.filter(booking => booking.user && booking.home),
    isLoggedIn: req.isLoggedIn,
    user: req.session.user
  });
};
