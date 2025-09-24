"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});

var _express = require("express");

var _staff = require("../model/staff");

var _staff2 = _interopRequireDefault(_staff);

var _adminAuth = require("../middleware/adminAuth");

var _auth = require("../helpers/auth");

var _formdataNode = require("formdata-node");

var _formdataNode2 = _interopRequireDefault(_formdataNode);

var _log = require("../model/log");

var _log2 = _interopRequireDefault(_log);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function _asyncToGenerator(fn) { return function () { var gen = fn.apply(this, arguments); return new Promise(function (resolve, reject) { function step(key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { return Promise.resolve(value).then(function (value) { step("next", value); }, function (err) { step("throw", err); }); } } return step("next"); }); }; }

var mkdirp = require('async-mkdirp');
var multer = require('multer');

var multer_upload = require("../config/multer.config");

var fs = require('fs');
var path = require('path');
// var mkdirp = require('mkdirp');


exports.default = function (_ref) {
  var config = _ref.config,
      db = _ref.db;

  var api = (0, _express.Router)();

  api.get('/', _adminAuth.userAuthentication, function (req, res) {

    var count = Number(req.query.count ? req.query.count : 10);
    var skip = Number(req.query.skip ? req.query.skip : 0);

    var query = _staff2.default.find({}).sort('-date').limit(count).skip(count * skip);

    query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }

      res.status(200).send({ status: true, data: logs });
    });
  });

  api.get('/all', _adminAuth.userAuthentication, function (req, res) {
    _staff2.default.find({}, function (err, forms) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      res.status(200).send({ status: true, data: forms });
    }).sort("-date");
  });

  api.get('/count', _adminAuth.userAuthentication, function (req, res) {
    _staff2.default.find({}, function (err, forms) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      res.status(200).send({ status: true, data: forms.length });
    });
  });

  api.get('/search', _adminAuth.userAuthentication, function (req, res) {
    var term = req.query.term;
    var count = 5;
    var query = _staff2.default.find({ $text: { $search: term } }, { score: { $meta: "textScore" } }).sort({
      score: { $meta: "textScore" }
    }).limit(count);

    query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }
      res.status(200).send({ status: true, data: logs });
    });
  });

  api.post('/', _adminAuth.adminAuthorization, function () {
    var _ref2 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee(req, res) {
      var staff_image, link, image_rand_name, product_link, full_product_link, newStaff;
      return regeneratorRuntime.wrap(function _callee$(_context) {
        while (1) {
          switch (_context.prev = _context.next) {
            case 0:
              staff_image = "";
              link = 'uploads/staffs';
              image_rand_name = (0, _auth.makeid)() + '.png';
              product_link = link + '/' + image_rand_name;
              full_product_link = process.env.URL + product_link;

              if (!req.files) {
                _context.next = 12;
                break;
              }

              _context.next = 8;
              return mkdirp('./' + link);

            case 8:
              _context.next = 10;
              return req.files.image.mv('./' + link + '/' + image_rand_name, function (err) {
                if (err) {
                  full_product_link = "";
                }
                staff_image = process.env.URL + product_link;
              });

            case 10:
              _context.next = 13;
              break;

            case 12:
              full_product_link = "";

            case 13:
              newStaff = new _staff2.default();


              newStaff.name = req.body.name;
              newStaff.date_joined = req.body.date_joined;
              newStaff.position = req.body.position;
              newStaff.title = req.body.title;
              newStaff.summary = req.body.summary;
              newStaff.alignment_score = req.body.alignment_score;
              newStaff.salary = req.body.salary;
              newStaff.image = full_product_link;
              newStaff.tel = req.body.tel;
              newStaff.experiences = req.body.experiences;
              newStaff.email = req.body.email;

              newStaff.save(function (err, s) {
                if (err) {
                  res.status(500).json({ status: false, msg: "A server error occured" });
                  return;
                }

                var log = new _log2.default();
                log.name = req.user_info.name;
                log.user = req.user_info._id;
                log.module = "staff";
                log.action = "add";

                log.save(function (err) {
                  if (err) {
                    res.status(500).json({ status: false, msg: "A server error occured" });
                    return;
                  }
                });

                res.send({ status: true, msg: "Staff has been added" });
              });

            case 26:
            case "end":
              return _context.stop();
          }
        }
      }, _callee, undefined);
    }));

    return function (_x, _x2) {
      return _ref2.apply(this, arguments);
    };
  }());

  api.get('/:id', _adminAuth.userAuthentication, function (req, res) {
    _staff2.default.findById(req.params.id, function (err, f) {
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
    _staff2.default.findById(req.params.id, function (err, newStaff) {
      if (err) {
        if (err.name == "CastError") {
          res.status(403).json({ status: false, msg: 'Invalid data!' });
        } else {
          res.status(403).json({ status: false, msg: err });
        }
        return;
      }

      newStaff.name = req.body.name;
      newStaff.date_joined = req.body.date_joined;
      newStaff.position = req.body.position;
      newStaff.title = req.body.title;
      newStaff.summary = req.body.summary;
      newStaff.alignment_score = req.body.alignment_score;
      newStaff.salary = req.body.salary;
      // newStaff.image = full_product_link;
      newStaff.tel = req.body.tel;
      newStaff.experiences = req.body.experiences;
      newStaff.email = req.body.email;

      newStaff.save(function (err, s) {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }
        var log = new _log2.default();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "staff";
        log.action = "edit";

        log.save(function (err) {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
        });
        res.send({ status: true, msg: "Staff has been added" });
      });
    });
  });

  api.delete('/:id', _adminAuth.adminAuthorization, function (req, res) {
    _staff2.default.findById(req.params.id, function (err, f) {
      if (err) {
        res.status(500).send(err);
        return;
      }
      if (f === null) {
        res.status(404).json({ status: false, msg: "Staff not found" });
        return;
      }

      if (f.image) {
        var existing_logo = f.image;
        existing_logo = existing_logo.replace(process.env.URL, '');
        try {
          if (fs.existsSync(existing_logo)) {
            fs.unlinkSync(existing_logo);
          }
        } catch (err) {
          console.log(err);
        }
      }

      _staff2.default.remove({
        "_id": f.id
      }, function (err, s) {
        if (err) {
          res.status(500).json({ status: false, msg: err });
          return;
        }

        var log = new _log2.default();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "staff";
        log.action = "delete";

        log.save(function (err) {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
        });

        res.json({ status: true, message: "Staff successfully deleted" });
      });
    });
  });

  return api;
};
//# sourceMappingURL=staff.js.map