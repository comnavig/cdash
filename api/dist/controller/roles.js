"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});

var _mongoose = require("mongoose");

var _mongoose2 = _interopRequireDefault(_mongoose);

var _express = require("express");

var _roles = require("../model/roles");

var _roles2 = _interopRequireDefault(_roles);

var _log = require("../model/log");

var _log2 = _interopRequireDefault(_log);

var _adminAuth = require("../middleware/adminAuth");

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function _asyncToGenerator(fn) { return function () { var gen = fn.apply(this, arguments); return new Promise(function (resolve, reject) { function step(key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { return Promise.resolve(value).then(function (value) { step("next", value); }, function (err) { step("throw", err); }); } } return step("next"); }); }; }

exports.default = function (_ref) {
  var config = _ref.config,
      db = _ref.db;

  var api = (0, _express.Router)();

  api.get('/', _adminAuth.userAuthentication, function (req, res) {
    _roles2.default.find({}, function (err, assets) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      res.status(200).send({ status: true, data: assets });
    }).sort("-date");
  });

  // /userAuthentication


  api.get('/count', _adminAuth.userAuthentication, function (req, res) {
    _roles2.default.find({}, function (err, assets) {
      if (err) {
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }
      res.status(200).send({ status: true, data: assets.length });
    });
  });

  api.post('/', _adminAuth.adminAuthorization, function (req, res) {
    _roles2.default.findOne({ name: req.body.name }, function () {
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

                res.json({ status: false, msg: "A roles with this name has already been added" });
                return _context.abrupt("return");

              case 6:
                newM = new _roles2.default();

                newM.name = req.body.name;
                newM.permissions = req.body.permissions;

                newM.save(function (err, s) {
                  if (err) {
                    res.status(500).json({ status: false, msg: "A server error occured" });
                    return;
                  }

                  var log = new _log2.default();
                  log.name = req.user_info.name;
                  log.user = req.user_info._id;
                  log.module = "roles";
                  log.action = "add";

                  log.save(function (err) {
                    if (err) {
                      res.status(500).json({ status: false, msg: "A server error occured" });
                      return;
                    }
                  });

                  res.status(200).send({ status: true, msg: "Roles successfully added" });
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
    _roles2.default.findById(req.params.id, function (err, form) {
      if (err) {
        if (err.name == "CastError") {
          res.status(403).json({ status: false, msg: 'Invalid data!' });
        } else {
          res.status(403).json({ status: false, msg: err });
        }
        return;
      }

      form.name = req.body.name;
      form.permissions = req.body.permissions;

      form.save(function (err, s) {
        if (err) {
          res.status(500).json({ status: false, msg: "A server error occured" });
          return;
        }

        var log = new _log2.default();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "roles";
        log.action = "edit";

        log.save(function (err) {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
        });

        res.status(200).send({ status: true, msg: "Role successfully edited" });
      });
    });
  });

  api.get('/:id', _adminAuth.userAuthentication, function (req, res) {
    _roles2.default.findById(req.params.id, function (err, org) {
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
    _roles2.default.findById(req.params.id, function (err, f) {
      if (err) {
        res.status(500).send(err);
        return;
      }
      if (f === null) {
        res.status(404).json({ status: false, msg: "Role not found" });
        return;
      }
      _roles2.default.remove({
        "_id": f.id
      }, function (err, s) {
        if (err) {
          res.status(500).json({ status: false, msg: err });
          return;
        }

        var log = new _log2.default();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "roles";
        log.action = "delete";

        log.save(function (err) {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
        });

        res.json({ status: true, message: "Role successfully deleted" });
      });
    });
  });

  return api;
};
//# sourceMappingURL=roles.js.map