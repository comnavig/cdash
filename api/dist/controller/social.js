"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});

var _mongoose = require("mongoose");

var _mongoose2 = _interopRequireDefault(_mongoose);

var _express = require("express");

var _social = require("../model/social");

var _social2 = _interopRequireDefault(_social);

var _social_setup = require("../model/social_setup.js");

var _social_setup2 = _interopRequireDefault(_social_setup);

var _log = require("../model/log");

var _log2 = _interopRequireDefault(_log);

var _adminAuth = require("../middleware/adminAuth");

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function _asyncToGenerator(fn) { return function () { var gen = fn.apply(this, arguments); return new Promise(function (resolve, reject) { function step(key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { return Promise.resolve(value).then(function (value) { step("next", value); }, function (err) { step("throw", err); }); } } return step("next"); }); }; }

var fetch = require('node-fetch');


var LoginWithTwitter = require('login-with-twitter');

var Twit = require('twit');

var request = require("request");

// var scope = ['r_basicprofile', 'r_fullprofile', 'r_emailaddress', 'r_network', 'r_contactinfo', 'rw_nus', 'rw_groups', 'w_messages'];
var scope = ['r_basicprofile', 'r_liteprofile', 'w_member_social', 'r_emailaddress'];

exports.default = function (_ref) {
  var config = _ref.config,
      db = _ref.db;

  var api = (0, _express.Router)();

  api.get('/', _adminAuth.userAuthentication, function (req, res) {
    var count = Number(req.query.count ? req.query.count : 10);
    var skip = Number(req.query.skip ? req.query.skip : 0);

    var query = _social2.default.find({}).sort('-date').limit(count).skip(count * skip);

    query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }

      res.status(200).send({ status: true, data: logs });
    });
  });

  api.get('/social-setup', _adminAuth.userAuthentication, function (req, res) {

    var query = _social_setup2.default.find({}).sort('-date');

    query.exec(function (err, logs) {
      if (err) {
        console.log(err);
        throw err;
      }

      res.status(200).send({ status: true, data: logs });
    });
  });

  api.post('/social-setup', _adminAuth.adminAuthorization, function (req, res) {

    var log = new _log2.default();
    log.name = req.user_info.name;
    log.user = req.user_info._id;
    log.module = "social [setup]";
    log.action = "edit";

    log.save();

    _social_setup2.default.findOne({ type: req.body.type }, function (err, social) {
      if (social) {
        social.type = req.body.type;
        social.data = req.body.data;

        social.save(function (err, s) {
          if (err) {
            console.log(err);
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }

          res.status(200).send({ status: true, msg: "Success" });
        });
      } else {
        var newAssets = new _social_setup2.default();

        newAssets.type = req.body.type;
        newAssets.data = req.body.data;

        newAssets.save(function (err, s) {
          if (err) {
            console.log(err);
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }

          res.status(200).send({ status: true, msg: "Success" });
        });
      }
    });
  });

  var _tokenSecret;
  var url_back;
  var social_data;

  api.get('/twitter', function (req, res) {
    url_back = req.query.url;
    var err_msg = "";

    _social_setup2.default.findOne({ type: 'twitter' }, function (err, social) {
      if (!social) {
        err_msg = "Kindly setup twitter config first";
        res.redirect(url_back + '?error=' + err_msg);

        res.status(404).send({ status: false, msg: err_msg });
        return;
      }

      social_data = social;

      var tw = new LoginWithTwitter({
        consumerKey: social.data.consumerKey,
        consumerSecret: social.data.consumerSecret,
        callbackUrl: social.data.callbackUrl
      });

      tw.login(function (err, tokenSecret, url) {
        if (err) {
          res.redirect(url_back + '?error');

          console.log("error is", err);
        }
        _tokenSecret = tokenSecret;

        res.redirect(url);
      });
    });
  });

  api.get('/twitter/callback', function (req, res) {

    var tw = new LoginWithTwitter({
      consumerKey: social_data.data.consumerKey,
      consumerSecret: social_data.data.consumerSecret,
      callbackUrl: social_data.data.callbackUrl
    });

    tw.callback({
      oauth_token: req.query.oauth_token,
      oauth_verifier: req.query.oauth_verifier
    }, _tokenSecret, function (err, user) {
      if (err) {
        res.redirect(url_back + '?error');
        console.log("error is", err);
      }

      var T = new Twit({
        consumer_key: social_data.data.consumerKey,
        consumer_secret: social_data.data.consumerSecret,
        // access_token: '824538938861899776-jYRv6RivS7P1K6VzosbRgdbbWesYMvu',
        // access_token_secret: 'ku2wbVnzoNtuPDioRZ9t6WIS9kvSyw4fTlE6SVB7qK16d',
        app_only_auth: true,
        // app_only_auth: true,
        timeout_ms: 60 * 1000, // optional HTTP request timeout to apply to all requests.
        strictSSL: true // optional - requires SSL certificates to be valid.
      });

      T.get('users/show', { screen_name: user.userName }).catch(function (err) {
        console.log('caught error', err.stack);
      }).then(function (result) {
        // console.log(result.data);


        var s = new _social2.default();

        s.type = 'twitter';
        s.data = result.data;
        s.otherData = user;

        s.save(function (err, s) {
          if (err) {
            console.log(err);
            res.redirect(url_back + "?error=Server Error");
            return;
          }
          res.redirect(url_back + '?success');
        });
      });
    });
  });

  api.post('/social', _adminAuth.adminAuthorization, function (req, res) {

    var log = new _log2.default();
    log.name = req.user_info.name;
    log.user = req.user_info._id;
    log.module = "social";
    log.action = "add";

    log.save();

    var social = new _social2.default();
    social.type = req.body.type;
    social.data = req.body.data;

    social.save(function (err, s) {
      if (err) {
        console.log(err);
        res.status(500).json({ status: false, msg: "A server error occured" });
        return;
      }

      res.status(200).send({ status: true, msg: "Success" });
    });
  });

  api.post('/instagram', _adminAuth.adminAuthorization, function (req, res) {
    var username = req.body.username;

    fetch('https://www.instagram.com/' + username, {
      method: 'GET'
    }).then(function (response) {
      return response.text();
    }).then(function (responseJson) {
      var jsonObject = responseJson.match(/<script type="text\/javascript">window\._sharedData = (.*)<\/script>/)[1].slice(0, -1);
      var data = JSON.parse(jsonObject);
      var s = new _social2.default();

      s.type = 'instagram';
      s.data = data.entry_data.ProfilePage[0].graphql.user;
      s.otherData = req.body.username;

      s.save(function (err, s) {
        if (err) {
          console.log(err);
          res.status(505).json({ status: false, msg: "Error occured" });
          return;
        }

        var log = new _log2.default();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "social";
        log.action = "add";

        log.save();

        res.json({ status: true, msg: "Success" });
      });
    }).catch(function (error) {
      console.log(error);
      res.status(404).json({ status: false, msg: "Instagram account doesn't exist" });
      return;
    });
  });

  var url_back_linkedIn = "";

  api.get('/linkedin', function (req, res) {
    url_back_linkedIn = req.query.url;
    var err_msg = "";

    _social_setup2.default.findOne({ type: 'linkedin' }, function (err, social) {
      if (!social) {

        err_msg = "Kindly setup linkedin config first";
        res.redirect(url_back_linkedIn + '?error=' + err_msg);

        res.status(404).send({ status: false, msg: err_msg });
        return;
      }

      var Linkedin = require('node-linkedin')(social.data.clientId, social.data.clientSec, social.data.callbackUrl);
      Linkedin.auth.authorize(res, scope);
      // Linkedin.auth.authorize(res, scope, (err, data) => {

      // });
    });
  });

  api.get('/linkedin/callback', function (req, res) {

    _social_setup2.default.findOne({ type: 'linkedin' }, function (err, social) {
      if (!social) {
        var err_msg = "Kindly setup linkedin config first";
        res.redirect(url_back_linkedIn + '?error=' + err_msg);
        res.status(404).send({ status: false, msg: err_msg });
        return;
      }

      var Linkedin = require('node-linkedin')(social.data.clientId, social.data.clientSec, social.data.callbackUrl);

      Linkedin.auth.getAccessToken(res, req.query.code, req.query.state, function (err, results) {
        if (err) {
          res.redirect(url_back_linkedIn + '?error=' + err);
          console.error("AccessError", err);
          return;
        }

        var linkedin = Linkedin.init(results.access_token, {
          timeout: 10000 /* 10 seconds */
        });

        linkedin.people.me(function (err, data) {
          if (err) {
            res.redirect(url_back_linkedIn + '?error=' + err);
            console.error("Profile Error", err);
            return;
          }

          var new_data = {};
          new_data['firstName'] = data.firstName.localized.en_US, new_data['lastName'] = data.lastName.localized.en_US;

          var s = new _social2.default();

          s.type = 'linkedin';
          s.data = new_data;
          s.otherData = req.query.code;

          s.save(function (err, s) {
            if (err) {
              console.log(err);
              res.redirect(url_back_linkedIn + "?error=Server Error");
              return;
            }
            res.redirect(url_back_linkedIn + '?success');
          });
        });
      });
    });
  });

  api.get('/:id', _adminAuth.userAuthentication, function () {
    var _ref2 = _asyncToGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee(req, res) {
      var soci;
      return regeneratorRuntime.wrap(function _callee$(_context) {
        while (1) {
          switch (_context.prev = _context.next) {
            case 0:
              _context.next = 2;
              return _social_setup2.default.findOne({ type: 'twitter' });

            case 2:
              soci = _context.sent;

              _social2.default.findById(req.params.id, function (err, s) {

                if (!s) {
                  res.status(404).send({ status: false, msg: "Social not found" });
                  return;
                }
                //UPDATE
                if (s.type == "twitter") {

                  var T = new Twit({
                    consumer_key: soci.data.consumerKey,
                    consumer_secret: soci.data.consumerSecret,
                    app_only_auth: true,
                    // app_only_auth: true,
                    timeout_ms: 60 * 1000, // optional HTTP request timeout to apply to all requests.
                    strictSSL: true // optional - requires SSL certificates to be valid.
                  });

                  T.get('users/show', { screen_name: s.otherData.userName }).catch(function (err) {
                    console.log('caught error', err.stack);
                  }).then(function (result) {

                    s.data = result.data;

                    s.save(function (err, s) {
                      if (err) {
                        console.log(err);
                        return;
                      }
                      res.send({ status: true, data: s });
                    });
                  });
                } else {
                  res.send({ status: true, data: s });
                }
              });

            case 4:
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

  api.delete('/:id', _adminAuth.adminAuthorization, function (req, res) {
    _social2.default.findById(req.params.id, function (err, f) {
      if (err) {
        res.status(500).send(err);
        return;
      }
      if (f === null) {
        res.status(404).json({ status: false, msg: "Role not found" });
        return;
      }
      _social2.default.remove({
        "_id": f.id
      }, function (err, s) {
        if (err) {
          res.status(500).json({ status: false, msg: err });
          return;
        }

        var log = new _log2.default();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "social";
        log.action = "delete";

        log.save(function (err) {
          if (err) {
            res.status(500).json({ status: false, msg: "A server error occured" });
            return;
          }
        });

        res.json({ status: true, message: "Social account successfully deleted" });
      });
    });
  });

  return api;
};
//# sourceMappingURL=social.js.map