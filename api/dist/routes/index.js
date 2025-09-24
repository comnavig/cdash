"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});

var _express = require("express");

var _express2 = _interopRequireDefault(_express);

var _config = require("../config");

var _config2 = _interopRequireDefault(_config);

var _middleware = require("../middleware");

var _middleware2 = _interopRequireDefault(_middleware);

var _db = require("../config/db");

var _db2 = _interopRequireDefault(_db);

var _user = require("../controller/user");

var _user2 = _interopRequireDefault(_user);

var _organization = require("../controller/organization");

var _organization2 = _interopRequireDefault(_organization);

var _assets = require("../controller/assets");

var _assets2 = _interopRequireDefault(_assets);

var _forms = require("../controller/forms");

var _forms2 = _interopRequireDefault(_forms);

var _asset_data = require("../controller/asset_data");

var _asset_data2 = _interopRequireDefault(_asset_data);

var _staff = require("../controller/staff");

var _staff2 = _interopRequireDefault(_staff);

var _maturity_score = require("../controller/maturity_score");

var _maturity_score2 = _interopRequireDefault(_maturity_score);

var _roles = require("../controller/roles");

var _roles2 = _interopRequireDefault(_roles);

var _logs = require("../controller/logs");

var _logs2 = _interopRequireDefault(_logs);

var _finance = require("../controller/finance");

var _finance2 = _interopRequireDefault(_finance);

var _social = require("../controller/social");

var _social2 = _interopRequireDefault(_social);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var router = (0, _express2.default)();

//connect to db
(0, _db2.default)(function (db) {
  //internal middleware
  router.use((0, _middleware2.default)({ config: _config2.default, db: db }));
  // api routes v1 (/v1)
  router.use('/user', (0, _user2.default)({ config: _config2.default, db: db }));
  router.use('/organization', (0, _organization2.default)({ config: _config2.default, db: db }));
  router.use('/asset', (0, _assets2.default)({ config: _config2.default, db: db }));
  router.use('/forms', (0, _forms2.default)({ config: _config2.default, db: db }));
  router.use('/asset_data', (0, _asset_data2.default)({ config: _config2.default, db: db }));
  router.use('/staff', (0, _staff2.default)({ config: _config2.default, db: db }));
  router.use('/maturity', (0, _maturity_score2.default)({ config: _config2.default, db: db }));
  router.use('/roles', (0, _roles2.default)({ config: _config2.default, db: db }));
  router.use('/logs', (0, _logs2.default)({ config: _config2.default, db: db }));
  router.use('/finance', (0, _finance2.default)({ config: _config2.default, db: db }));
  router.use('/social', (0, _social2.default)({ config: _config2.default, db: db }));
});

exports.default = router;
//# sourceMappingURL=index.js.map