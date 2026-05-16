const path = require('path');
const express = require('express');

const hostRouter = express.Router();

const hostController = require('../controllers/hostController');
const homesController = require("../controllers/storeController");

hostRouter.get('/add-home', hostController.getAddHome);
hostRouter.post('/add-home', hostController.postAddHome);
hostRouter.get('/host-home', hostController.getHostHomes);
hostRouter.get('/bookings', hostController.getHostBookings);
hostRouter.get('/edit-home/:homeId', hostController.getEditHome);
hostRouter.post('/edit-home', hostController.postEditHome);
hostRouter.post('/delete-home/:homeId', hostController.postDeleteHome);




module.exports = hostRouter;
