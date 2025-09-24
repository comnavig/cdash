import express from "express";
import config from "../config";
import middleware from "../middleware";
import initializeDb from "../config/db";
import user from "../controller/user";
import organization from "../controller/organization";
import assets from "../controller/assets";
import forms from "../controller/forms";
import asset_data from "../controller/asset_data";
import staff from "../controller/staff";
import maturity_score from "../controller/maturity_score";
import roles from "../controller/roles";
import log from "../controller/logs";
import finance from "../controller/finance";
import social from "../controller/social";



let router = express();

//connect to db
initializeDb(db => {
  //internal middleware
  router.use(middleware({ config, db }));
  // api routes v1 (/v1)
  router.use('/user', user({ config, db }));
  router.use('/organization', organization({ config, db }));
  router.use('/asset', assets({ config, db }));
  router.use('/forms', forms({ config, db }));
  router.use('/asset_data', asset_data({ config, db }));
  router.use('/staff', staff({ config, db }));
  router.use('/maturity', maturity_score({ config, db }));
  router.use('/roles', roles({ config, db }));
  router.use('/logs', log({ config, db }));
  router.use('/finance', finance({ config, db }));
  router.use('/social', social({ config, db }));
  
  
});




export default router;
