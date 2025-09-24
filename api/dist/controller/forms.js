"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});

var _mongoose = require("mongoose");

var _mongoose2 = _interopRequireDefault(_mongoose);

var _express = require("express");

var _forms = require("../model/forms");

var _forms2 = _interopRequireDefault(_forms);

var _bodyParser = require("body-parser");

var _bodyParser2 = _interopRequireDefault(_bodyParser);

var _passport = require("passport");

var _passport2 = _interopRequireDefault(_passport);

var _nodeEmoji = require("node-emoji");

var _nodeEmoji2 = _interopRequireDefault(_nodeEmoji);

var _config = require("../config");

var _config2 = _interopRequireDefault(_config);

var _authmiddleware = require("../middleware/authmiddleware");

var _adminAuth = require("../middleware/adminAuth");

var _auth = require("../helpers/auth");

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

exports.default = function (_ref) {
  var config = _ref.config,
      db = _ref.db;

  var api = (0, _express.Router)();

  api.get('/', _adminAuth.userAuthentication, function (req, res) {
    _forms2.default.find({}, function (err, forms) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      res.status(200).send({ status: true, data: forms });
    }).sort("-date");
  });

  api.post('/', _adminAuth.adminAuthorization, function (req, res) {
    //name {{string}}, value_type {{string}}, required {{Boolean}}, chart {{Boolean}}
    // var data = {
    //     name: req.body.name,
    //     value_type: req.body.value_type,
    //     required: req.body.required,
    //     chart: req.body.chart
    // }


    var newForm = new _forms2.default();
    newForm.name = req.body.name;
    newForm.value_type = req.body.value_type; //dropdown, userlist, file, textinput, number
    newForm.required = req.body.required;
    newForm.percentage = req.body.percentage;
    newForm.chart = req.body.chart;
    newForm.values = req.body.values;

    newOrg.save(function (err, s) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      res.status(200).send({ status: true, msg: "Form has been added" });
    });
  });

  api.get('/:id', _adminAuth.userAuthentication, function (req, res) {
    _forms2.default.findById(req.params.id, function (err, f) {
      if (err) {
        if (err.name == "CastError") {
          res.status(403).json({ status: false, msg: 'Invalid data!' });
        } else {
          res.status(403).json({ status: false, msg: err });
        }
        return;
      }
      res.json({ status: true, data: f });
    });
  });

  api.put('/:id', _adminAuth.userAuthentication, function (req, res) {
    _forms2.default.findById(req.params.id, function (err, form) {
      if (err) {
        if (err.name == "CastError") {
          res.status(403).json({ status: false, msg: 'Invalid data!' });
        } else {
          res.status(403).json({ status: false, msg: err });
        }
        return;
      }

      form.name = req.body.name;
      form.value_type = req.body.value_type;
      form.required = req.body.required;
      form.percentage = req.body.percentage;
      form.chart = req.body.chart;
      form.values = req.body.values;

      form.save(function (err, s) {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }
        res.status(200).send({ status: true, msg: "Form successfully edited" });
      });
    });
  });

  api.delete('/:id', _adminAuth.adminAuthorization, function (req, res) {
    _forms2.default.findById(req.params.id, function (err, f) {
      if (err) {
        res.status(500).send(err);
        return;
      }
      if (f === null) {
        res.status(404).json({ status: false, msg: "Form not found" });
        return;
      }
      _forms2.default.remove({
        "_id": f.id
      }, function (err, s) {
        if (err) {
          res.status(500).json({ status: false, msg: err });
          return;
        }
        res.json({ status: true, message: "Form successfully deleted" });
      });
    });
  });

  return api;
};
//# sourceMappingURL=forms.js.map