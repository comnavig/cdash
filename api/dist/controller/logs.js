"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});

var _mongoose = require("mongoose");

var _mongoose2 = _interopRequireDefault(_mongoose);

var _express = require("express");

var _log = require("../model/log");

var _log2 = _interopRequireDefault(_log);

var _adminAuth = require("../middleware/adminAuth");

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var moment = require('moment');

exports.default = function (_ref) {
  var config = _ref.config,
      db = _ref.db;

  var api = (0, _express.Router)();

  api.get('/', _adminAuth.userAuthentication, function (req, res) {
    var count = Number(req.query.count ? req.query.count : 10);
    var skip = Number(req.query.skip ? req.query.skip : 0);

    var query = _log2.default.find({}).sort('-date').limit(count).skip(count * skip);

    query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }

      res.status(200).send({ status: true, data: logs });
    });

    // Logs.find({}, (err, logs) => {
    //   if (err) {
    //     res.status(500).json({status: false, msg: "A server error occured"});
    //     return;
    //   }
    //     res.status(200).send({status: true, data: logs});
    // })
    // .sort("-date");
  });

  api.get('/day', _adminAuth.userAuthentication, function (req, res) {
    // var d_day = "2020-01-27";
    var d_day = "2020-01-27T14:56:59.301Z";
    var date = d_day ? new Date(new Date(d_day).getFullYear(), 11, 31) : new Date(new Date().getFullYear(), 11, 31);
    var date = date.setHours(23, 59, 59, 999);
    // var end_real_year = new Date(date);
    var today = moment().startOf('day');
    _log2.default.find({ date: {
        $gte: today.toDate(),
        $lte: moment(today).endOf('day').toDate() } }, function (err, assets) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      res.status(200).send({ status: true, data: assets });
    }).sort("-date");
  });

  api.get('/:id', _adminAuth.userAuthentication, function (req, res) {
    _log2.default.findById(req.params.id, function (err, org) {
      if (err) {
        if (err.name == "CastError") {
          res.status(403).json({ status: false, msg: 'Invalid data!' });
        } else {
          res.status(403).json({ status: false, msg: err });
        }
        return;
      }
      res.json({ status: true, data: org });
    });
  });

  api.get('/count', _adminAuth.userAuthentication, function (req, res) {
    _log2.default.find({}, function (err, forms) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      res.status(200).send({ status: true, data: forms.length });
    });
  });

  api.delete('/:id', _adminAuth.adminAuthorization, function (req, res) {
    _log2.default.findById(req.params.id, function (err, f) {
      if (err) {
        res.status(500).send(err);
        return;
      }
      if (f === null) {
        res.status(404).json({ status: false, msg: "Log not found" });
        return;
      }
      _log2.default.remove({
        "_id": f.id
      }, function (err, s) {
        if (err) {
          res.status(500).json({ status: false, msg: err });
          return;
        }
        res.json({ status: true, message: "Log successfully deleted" });
      });
    });
  });

  return api;
};
//# sourceMappingURL=logs.js.map