import mongoose from "mongoose";
import { Router } from "express";
import Assets from "../model/assets";
import Asset_Data from "../model/asset_data";
import Logs from "../model/log";
import { makeid } from "../helpers/auth";
const mkdirp = require('async-mkdirp');
// import notification from "../services/notification";

import { generateAccessToken, respond, authenticate } from "../middleware/authmiddleware";
import { adminAuthorization, userAuthentication, superadminAuthorization } from "../middleware/adminAuth";
import { getID } from "../helpers/auth";


export default ({ config, db }) => {
  let api = Router();

  api.get('/', userAuthentication, (req, res) => {

    let count = Number(req.query.count ? req.query.count : 10);
    let skip = Number(req.query.skip ? req.query.skip : 0);
    
    var query = Assets.find({}).sort('-date').limit(count)
    .skip(count * skip);

    query.exec(function (err, logs) {
        if (err) {
          console.log(err);
          throw err;
        }

        res.status(200).send({status: true, data: logs});

    });

  });


  api.get('/all', userAuthentication, (req, res) => {
    Assets.find({}, (err, assets) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
        res.status(200).send({status: true, data: assets});
    })
    .sort("-date");
  });


  api.post('/', adminAuthorization, async (req, res) => {
    // console.log(req.body);

    var icon_image = "";
    var icon_link = 'uploads/icon';
    var icon_rand_name = makeid()+'.png';
    var icon_links = icon_link+'/'+icon_rand_name;
    var full_icon_link = process.env.URL+icon_links;
    var iconExists = false;

    // if (!req.files && !req.body.icon_name) {
    //   res.json({status: false, msg: "Please select an icon for this asset"});
    //   return;
    // }

    if (req.files) {
      if (req.files.icon) {
        iconExists = true;
        await mkdirp( './'+icon_link);
        await req.files.icon.mv('./'+icon_link+'/'+icon_rand_name, function(err) {
          if (err) { 
            full_icon_link = "";
          }
        });
      } 
    }



    Assets.findOne({name: req.body.name}, async (err, asset) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
      if(asset) {
        res.json({status: false, msg: "An asset with this name has already been added"});
        return;
      }


      let newAssets = new Assets();
      newAssets.name = req.body.name;
      newAssets.icon = iconExists ? full_icon_link : req.body.icon_name;
      newAssets.form = req.body.forms;
      newAssets.currency = req.body.currency;

      newAssets.save((err, s) => {
        if (err) {
            res.status(500).json({status: false, msg: "A server error occured"});
            return;
        }
        let log = new Logs();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "asset container";
        log.action = "add";
        
        log.save((err) => {
          if (err) {
              res.status(500).json({status: false, msg: "A server error occured"});
              return;
          }
        })

        res.status(200).send({status: true, msg: `Asset has been added`});
  
      })

      
      
    });
  });


  api.get('/count', userAuthentication, (req, res) => {
    Assets.find({}, (err, users) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
        // we have deleted the user
        res.status(200).send({status: true, data: users.length});
    })
  });





  api.put('/:id', userAuthentication, async (req, res) => {

    var icon_image = "";
    var icon_link = 'uploads/icon';
    var icon_rand_name = makeid()+'.png';
    var icon_links = icon_link+'/'+icon_rand_name;
    var full_icon_link = process.env.URL+icon_links;
    var iconExists = false;

    var icon_name = req.body.icon_name ? req.body.icon_name : "";

    Assets.findById(req.params.id, async (err, form) => {
      if (err) {
          if (err.name == "CastError") {
            res.status(403).json({status: false, msg: 'Invalid data!'});
          } else {
            res.status(403).json({status: false, msg: err});
          }
        return;
      }




      if (req.files) {
        if (req.files.icon) {
          iconExists = true;
          var existing_logo = form.icon;
          existing_logo = existing_logo.replace(process.env.URL,'');
          try {
            if (fs.existsSync(existing_logo)) {
              fs.unlinkSync(existing_logo)
            }
          } catch(err) {
            console.log(err)
          }


          await mkdirp( './'+icon_link);
          await req.files.icon.mv('./'+icon_link+'/'+icon_rand_name, function(err) {
            if (err) { 
              full_icon_link = "";
            }
          });
        } 
      }


      
      form.name = req.body.name;
      form.form = req.body.forms;
      form.currency = req.body.currency;
      form.icon = iconExists ? full_icon_link : icon_name;
      
      form.save((err, s) => {
        if (err) {
            res.status(500).json({status: false, msg: "A server error occured"});
            return;
        }

        let log = new Logs();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "asset container";
        log.action = "edit";
        
        log.save((err) => {
          if (err) {
              res.status(500).json({status: false, msg: "A server error occured"});
              return;
          }
        })


        res.status(200).send({status: true, msg: `Asset successfully edited`});
  
      })

    });
  });





  api.get('/:id', userAuthentication, (req, res) => {
    Assets.findById(req.params.id, (err, org) => {
      if (err) {
          if (err.name == "CastError") {
            res.status(403).json({status: false, msg: 'Invalid data!'});
          } else {
            res.status(403).json({status: false, msg: err});
          }
        return;
      }
      res.json({status: true, data: org});
    });
  });



  api.get('/asset_data/:id', userAuthentication, (req, res) => {
 


    let count = Number(req.query.count ? req.query.count : 10);
    let skip = Number(req.query.skip ? req.query.skip : 0);
   
    var query = Asset_Data.find({asset_id : req.params.id}).sort('-date').limit(count)
    .skip(count * skip);

    query.exec(function (err, logs) {
        if (err) {
          console.log(err);
          throw err;
        }

        res.status(200).send({status: true, data: logs});

    });

  });




  api.delete('/:id', adminAuthorization, async (req, res) => {
    Assets.findById(req.params.id, (err, f) => {
    if (err) {
        res.status(500).send(err);
        return;
      }
      if (f === null) {
        res.status(404).json({status: false, msg: "Asset not found"});
        return;
      }
      Assets.remove({
        "_id": f.id
      },async (err, s) => {
          if (err) {
            res.status(500).json({status: false, msg: err});
            return;
          }
          let isDelete = await Asset_Data.deleteMany({asset_id:req.params.id});
          let log = new Logs();
          log.name = req.user_info.name;
          log.user = req.user_info._id;
          log.module = "asset container";
          log.action = "delete";
          
          log.save((err) => {
            if (err) {
                res.status(500).json({status: false, msg: "A server error occured"});
                return;
            }
          })
          
          res.json({ status: true, message: "Asset successfully deleted" });
         });
    });
  });


  
  return api;
}
