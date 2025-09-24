"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});

var _mongoose = require("mongoose");

var _mongoose2 = _interopRequireDefault(_mongoose);

var _express = require("express");

var _finance = require("../model/finance");

var _finance2 = _interopRequireDefault(_finance);

var _log = require("../model/log");

var _log2 = _interopRequireDefault(_log);

var _authmiddleware = require("../middleware/authmiddleware");

var _adminAuth = require("../middleware/adminAuth");

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

exports.default = function (_ref) {
  var config = _ref.config,
      db = _ref.db;

  var api = (0, _express.Router)();

  api.get('/', _adminAuth.userAuthentication, function (req, res) {

    var count = Number(req.query.count ? req.query.count : 10);
    var skip = Number(req.query.skip ? req.query.skip : 0);

    var query = _finance2.default.find({}).sort('-date').limit(count).skip(count * skip);

    query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }

      res.status(200).send({ status: true, data: logs });
    });
  });

  api.get('/all', _adminAuth.userAuthentication, function (req, res) {
    _finance2.default.find({}, function (err, assets) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      res.status(200).send({ status: true, data: assets });
    }).sort("-date");
  });

  api.post('/', _adminAuth.adminAuthorization, function (req, res) {
    //   console.log(req);
    //   res.json({status: true, msg: "..."});
    //   return;
    _finance2.default.findOne({ asset_data_id: req.body.asset_data_id }, function (err, f) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }

      if (f) {
        res.json({ status: false, msg: "Finance data has already been added for this asset" });
        return;
      }
      var type = req.body.type;

      f.asset_data_id = req.body.asset_data_id;
      f.asset_id = req.body.asset_id;
      f.currency = req.body.currency;
      if (type == recurrent_month) {
        f.recurrent_month = req.body.data;
      } else if (type == recurrent_year) {
        f.recurrent_year = req.body.data;
      } else if (type == historical_data) {
        f.historical_data = req.body.data;
      }
      // else {
      //     newAssets.historical_data = req.body.data;
      // }


      f.save(function (err, s) {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }

        var log = new _log2.default();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "asset [Finance]";
        log.action = "add";

        log.save(function (err) {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
        });

        res.status(200).send({ status: true, msg: "Asset data has successfully been added" });
      });
    });
  });

  api.put('/:id', _adminAuth.userAuthentication, function (req, res) {
    Asset_Data.findById(req.params.id, function (err, form) {
      if (err) {
        if (err.name == "CastError") {
          res.status(403).json({ status: false, msg: 'Invalid data!' });
        } else {
          res.status(403).json({ status: false, msg: err });
        }
        return;
      }

      form.data = req.body.data;

      form.save(function (err, s) {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }

        var log = new _log2.default();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "asset";
        log.action = "edit";

        log.save(function (err) {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
        });
        res.status(200).send({ status: true, msg: "Asset successfully edited" });
      });
    });
  });

  api.get('/:id', _adminAuth.userAuthentication, function (req, res) {
    Asset_Data.findById(req.params.id, function (err, org) {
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

  api.delete('/:id', _adminAuth.adminAuthorization, function (req, res) {
    Asset_Data.findById(req.params.id, function (err, f) {
      if (err) {
        res.status(500).send(err);
        return;
      }
      if (f === null) {
        res.status(404).json({ status: false, msg: "Asset data not found" });
        return;
      }
      Asset_Data.remove({
        "_id": f.id
      }, function (err, s) {
        if (err) {
          res.status(500).json({ status: false, msg: err });
          return;
        }

        var log = new _log2.default();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "asset";
        log.action = "delete";

        log.save(function (err) {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
        });

        res.json({ status: true, message: "Asset data successfully deleted" });
      });
    });
  });

  return api;
};
//# sourceMappingURL=finance.js.map