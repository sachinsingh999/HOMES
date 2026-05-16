const Home = require("../models/home");
const User = require("../models/user");
const Booking = require("../models/booking");

exports.getHomes = (req, res, next) => {
  Home.find().then((reghouse) => {
    res.render("store/home-list", {
      reghouse: reghouse,
      isLoggedIn: req.isLoggedIn,
      user: req.session.user,
    });
  }).catch(next);
};

exports.getBookings = (req, res, next) => {
  if (!req.isLoggedIn) {
    return res.redirect("/login");
  }

  Home.find().then((reghouse) => {
    res.render("store/bookings", {
      reghouse: reghouse,
      isLoggedIn: req.isLoggedIn,
      user: req.session.user,
    });
  }).catch(next);
};

exports.getBookingForm = (req, res, next) => {
  if (!req.isLoggedIn) {
    return res.redirect("/login");
  }

  Home.findById(req.params.homeId).then((home) => {
    if (!home) {
      return res.redirect("/home");
    }

    res.render("store/bookings", {
      home,
      reghouse: [home],
      isLoggedIn: req.isLoggedIn,
      user: req.session.user,
    });
  }).catch(next);
};
exports.getFavlist = async (req, res) => {
  if (!req.isLoggedIn) {
    return res.redirect("/login");
  }

  const userId = req.session.user._id;
  const user = await User.findById(userId).populate("favourites");
  res.render("store/fav-list", {
    filteredHomes: user ? user.favourites : [],
    isLoggedIn: req.isLoggedIn,
    user: req.session.user,
  });
};

exports.getIndex = (req, res, next) => {
  Home.find().then((reghouse) => {
    res.render("store/index", {
      isLoggedIn: req.isLoggedIn,

      reghouse: reghouse,
      user: req.session.user,
    });
  }).catch(next);
};

exports.getHomeDetails = (req, res, next) => {
  const homeId = req.params.homeId;

  Home.findById(homeId).then((home) => {
    if (!home) {
      res.redirect("/home");
    } else {
      res.render("store/home-detail", {
        isLoggedIn: req.isLoggedIn,

        home: home,
        user: req.session.user,
      });
    }
  }).catch(next);
};

exports.postAddToFav = async(req, res) => {
  if (!req.isLoggedIn) {
    return res.redirect("/login");
  }

  const homeId = req.body.homeId;
  const userId = req.session.user._id;
  const user = await User.findById(userId);

  if(user && !user.favourites.some(fav => fav.toString() === homeId)){
      user.favourites.push(homeId);
      await user.save()



  }
  res.redirect('/favourites')






};

exports.postDeleteFav = async(req, res) => {
  if (!req.isLoggedIn) {
    return res.redirect("/login");
  }

  const homeId = req.params.homeId;
  const userId = req.session.user._id;
  const user = await User.findById(userId);

  if(user){
      user.favourites = user.favourites.filter(fav => fav.toString() !== homeId);
      await user.save();
  }
  res.redirect('/favourites')

};
exports.getBooked = async (req, res) => {
  if (!req.isLoggedIn) {
    return res.redirect("/login");
  }

  const bookings = await Booking.find({
    user: req.session.user._id
  }).populate("home");

  res.render("store/booked", {
    bookings: bookings.filter(booking => booking.home),
    isLoggedIn: req.isLoggedIn,
    user: req.session.user
  });
};



exports.postBooked = async (req, res, next) => {
  if (!req.isLoggedIn) {
    return res.redirect("/login");
  }

  try {
    const home = await Home.findById(req.body.homeId);
    if (!home || !home.host) {
      return res.redirect("/home");
    }

    const booking = new Booking({
      user: req.session.user._id,
      home: home._id,
      host: home.host,
      name: req.body.name,
      email: req.body.email,
      checkIn: req.body.checkIn,
      checkOut: req.body.checkOut
    });

    await booking.save();

    res.redirect("/booked");
  } catch (err) {
    next(err);
  }
};
