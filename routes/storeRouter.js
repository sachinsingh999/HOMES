const path = require('path');
const express = require('express');

const storeRouter = express.Router();
const rootDir = require('../utils/pathUtil');

const homesController = require('../controllers/storeController');


storeRouter.get('/',homesController.getIndex);
storeRouter.get('/bookings',homesController.getBookings);
storeRouter.get('/bookings/:homeId', homesController.getBookingForm);
storeRouter.get('/favourites',homesController.getFavlist);
storeRouter.get('/home',homesController.getHomes);
storeRouter.get('/home/:homeId',homesController.getHomeDetails);
storeRouter.post('/favourites',homesController.postAddToFav);
storeRouter.post('/favourites/delete/:homeId',homesController.postDeleteFav);


storeRouter.post('/booked',homesController.postBooked);
storeRouter.get('/booked', homesController.getBooked); // ✅ ADD THIS







module.exports = storeRouter;
