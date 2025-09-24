"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});

var _mongoose = require("mongoose");

var _mongoose2 = _interopRequireDefault(_mongoose);

var _express = require("express");

var _maturity_score = require("../model/maturity_score");

var _maturity_score2 = _interopRequireDefault(_maturity_score);

var _log = require("../model/log");

var _log2 = _interopRequireDefault(_log);

var _adminAuth = require("../middleware/adminAuth");

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function _asyncToGenerator(fn) { return function () { var gen = fn.apply(this, arguments); return new Promise(function (resolve, reject) { function step(key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { return Promise.resolve(value).then(function (value) { step("next", value); }, function (err) { step("throw", err); }); } } return step("next"); }); }; }
// import notification from "../services/notification";


exports.default = function (_ref) {
  var config = _ref.config,
      db = _ref.db;

  var api = (0, _express.Router)();

  api.get('/', _adminAuth.userAuthentication, function (req, res) {

    var count = Number(req.query.count ? req.query.count : 10);
    var skip = Number(req.query.skip ? req.query.skip : 0);

    var query = _maturity_score2.default.find({}).sort('-date').limit(count).skip(count * skip);

    query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }

      res.status(200).send({ status: true, data: logs });
    });
  });

  api.get('/all', _adminAuth.userAuthentication, function (req, res) {

    _maturity_score2.default.find({}, function (err, assets) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      res.status(200).send({ status: true, data: assets });
    }).sort("-date");
  });

  api.get('/count', _adminAuth.userAuthentication, function (req, res) {

    _maturity_score2.default.find({}, function (err, assets) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      res.status(200).send({ status: true, data: assets.length });
    });
  });

  api.post('/', _adminAuth.adminAuthorization, function (req, res) {
    _maturity_score2.default.findOne({ parameter: req.body.parameter }, function () {
      var _ref2 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee(err, asset) {
        var newM;
        return regeneratorRuntime.wrap(function _callee$(_context) {
          while (1) {
            switch (_context.prev = _context.next) {
              case 0:
                if (!err) {
                  _context.next = 3;
                  break;
                }

                res.status(500).json({ status: false, msg: "A server error occured" });
                return _context.abrupt("return");

              case 3:
                if (!asset) {
                  _context.next = 6;
                  break;
                }

                res.json({ status: false, msg: "A maturity score with this parameter has already been added, try editting?" });
                return _context.abrupt("return");

              case 6:
                newM = new _maturity_score2.default();

                newM.parameter = req.body.parameter;
                newM.score = req.body.score;

                newM.save(function (err, s) {
                  if (err) {
                    res.status(500).json({ status: false, msg: "A server error occured" });
                    return;
                  }

                  var log = new _log2.default();
                  log.name = req.user_info.name;
                  log.user = req.user_info._id;
                  log.module = "ict maturity score";
                  log.action = "add";

                  log.save(function (err) {
                    if (err) {
                      res.status(500).json({ status: false, msg: "A server error occured" });
                      return;
                    }
                  });

                  res.status(200).send({ status: true, msg: "Maturity score successfully added" });
                });

              case 10:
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
  });

  api.put('/:id', _adminAuth.userAuthentication, function (req, res) {
    _maturity_score2.default.findById(req.params.id, function (err, form) {
      if (err) {
        if (err.name == "CastError") {
          res.status(403).json({ status: false, msg: 'Invalid data!' });
        } else {
          res.status(403).json({ status: false, msg: err });
        }
        return;
      }

      form.parameter = req.body.parameter;
      form.score = req.body.score;

      form.save(function (err, s) {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }

        var log = new _log2.default();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "ict maturity score";
        log.action = "edit";

        log.save(function (err) {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
        });

        res.status(200).send({ status: true, msg: "Maturity score successfully edited" });
      });
    });
  });

  api.get('/:id', _adminAuth.userAuthentication, function (req, res) {
    _maturity_score2.default.findById(req.params.id, function (err, org) {
      if (err) {
        if (err.name == "CastError") {
          res.status(403).json({ status: false, msg: 'Invalid data!' });
        } else {
          res.status(403).json({ status: false, msg: err });
        }
        return;
      }

      var log = new _log2.default();
      log.name = req.user_info.name;
      log.user = req.user_info._id;
      log.module = "ict maturity score";
      log.action = "view";

      log.save(function (err) {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }
      });

      res.json({ status: true, data: org });
    });
  });

  api.post('/average', _adminAuth.userAuthentication, function () {
    var _ref3 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee3(req, res) {
      return regeneratorRuntime.wrap(function _callee3$(_context3) {
        while (1) {
          switch (_context3.prev = _context3.next) {
            case 0:
              _maturity_score2.default.find({}, function () {
                var _ref4 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee2(err, scores) {
                  var sum, length;
                  return regeneratorRuntime.wrap(function _callee2$(_context2) {
                    while (1) {
                      switch (_context2.prev = _context2.next) {
                        case 0:
                          if (!err) {
                            _context2.next = 3;
                            break;
                          }

                          if (err.name == "CastError") {
                            res.status(403).json({ status: false, msg: 'Invalid data!' });
                          } else {
                            res.status(403).json({ status: false, msg: err });
                          }
                          return _context2.abrupt("return");

                        case 3:
                          sum = 0;
                          length = scores.length;
                          _context2.next = 7;
                          return scores.forEach(function (element, i) {
                            sum += Number(element.score);
                          });

                        case 7:

                          res.json({ status: true, average: Math.round(sum / length), sum: sum, length: length });

                        case 8:
                        case "end":
                          return _context2.stop();
                      }
                    }
                  }, _callee2, undefined);
                }));

                return function (_x5, _x6) {
                  return _ref4.apply(this, arguments);
                };
              }());

            case 1:
            case "end":
              return _context3.stop();
          }
        }
      }, _callee3, undefined);
    }));

    return function (_x3, _x4) {
      return _ref3.apply(this, arguments);
    };
  }());

  api.delete('/:id', _adminAuth.adminAuthorization, function (req, res) {
    _maturity_score2.default.findById(req.params.id, function (err, f) {
      if (err) {
        res.status(500).send(err);
        return;
      }
      if (f === null) {
        res.status(404).json({ status: false, msg: "Maturity score not found" });
        return;
      }
      _maturity_score2.default.remove({
        "_id": f.id
      }, function (err, s) {
        if (err) {
          res.status(500).json({ status: false, msg: err });
          return;
        }

        var log = new _log2.default();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "ict maturity score";
        log.action = "delete";

        log.save(function (err) {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
        });

        res.json({ status: true, message: "Maturity score successfully deleted" });
      });
    });
  });

  return api;
};
//# sourceMappingURL=maturity_score.js.map