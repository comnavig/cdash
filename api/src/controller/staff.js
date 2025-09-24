
import { Router } from "express";
import Staff from "../model/staff";

import { adminAuthorization, userAuthentication, superadminAuthorization } from "../middleware/adminAuth";

import { makeid } from "../helpers/auth";
const mkdirp = require('async-mkdirp');
const multer = require('multer');
import FormData from 'formdata-node';
var multer_upload = require("../config/multer.config");

import Logs from "../model/log";


const fs = require('fs');
const path = require('path');
// var mkdirp = require('mkdirp');


export default ({ config, db }) => {
  let api = Router();

  api.get('/', userAuthentication, (req, res) => {

    let count = Number(req.query.count ? req.query.count : 10);
    let skip = Number(req.query.skip ? req.query.skip : 0);
    
    var query = Staff.find({}).sort('-date').limit(count)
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
    Staff.find({}, (err, forms) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
        res.status(200).send({status: true, data: forms});
    })
    .sort("-date");
  });

  api.get('/count', userAuthentication, (req, res) => {
    Staff.find({}, (err, forms) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
        res.status(200).send({status: true, data: forms.length});
    })
  });






  api.get('/search', userAuthentication, (req, res) => {
    let term = req.query.term;
    let count = 5;
    var query = Staff.find( { $text: { $search : term } },
      { score : { $meta: "textScore" } } )
    .sort( {
      score: { $meta : "textScore" }
    } ).limit(count)

    query.exec(function (err, logs) {
        if (err) {
          console.log(err);
          throw err;
        }
        res.status(200).send({status: true, data: logs});
    });

  });


  api.post('/', adminAuthorization, async (req, res) => {
    var staff_image = "";
    var link = 'uploads/staffs';
    var image_rand_name = makeid()+'.png';
    var product_link = link+'/'+image_rand_name;
    var full_product_link = process.env.URL+product_link;

    if (req.files) {
      await mkdirp( './'+link);
      await req.files.image.mv('./'+link+'/'+image_rand_name, function(err) {
        if (err) { 
          full_product_link = "";
        }
          staff_image = process.env.URL+product_link;
      });
    } else {
      full_product_link = "";
    }

    let newStaff = new Staff();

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
  
    newStaff.save((err, s) => {
      if (err) {
          res.status(500).json({status: false, msg: "A server error occured"});
          return;
      }

      let log = new Logs();
      log.name = req.user_info.name;
      log.user = req.user_info._id;
      log.module = "staff";
      log.action = "add";
      
      log.save((err) => {
        if (err) {
            res.status(500).json({status: false, msg: "A server error occured"});
            return;
        }
      })


      res.send({status: true, msg: `Staff has been added`});
    })
});





  api.get('/:id', userAuthentication, (req, res) => {
    Staff.findById(req.params.id, (err, f) => {
      if (err) {
          if (err.name == "CastError") {
            res.status(403).json({status: false, msg: 'Invalid data!'});
          } else {
            res.status(403).json({status: false, msg: err});
          }
        return;
      }
      res.json({status: true, data: f});
    });
  });




  api.put('/:id', userAuthentication, (req, res) => {
    Staff.findById(req.params.id, (err, newStaff) => {
      if (err) {
          if (err.name == "CastError") {
            res.status(403).json({status: false, msg: 'Invalid data!'});
          } else {
            res.status(403).json({status: false, msg: err});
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
    
      newStaff.save((err, s) => {
        if (err) {
            res.status(500).json({status: false, msg: "A server error occured"});
            return;
        }
        let log = new Logs();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "staff";
        log.action = "edit";
        
        log.save((err) => {
          if (err) {
              res.status(500).json({status: false, msg: "A server error occured"});
              return;
          }
        })
        res.send({status: true, msg: `Staff has been added`});
      })

    });
  });



  api.delete('/:id', adminAuthorization, (req, res) => {
    Staff.findById(req.params.id, (err, f) => {
    if (err) {
        res.status(500).send(err);
        return;
      }
      if (f === null) {
        res.status(404).json({status: false, msg: "Staff not found"});
        return;
      }


      if (f.image) {
        var existing_logo = f.image;
        existing_logo = existing_logo.replace(process.env.URL,'');
        try {
          if (fs.existsSync(existing_logo)) {
            fs.unlinkSync(existing_logo)
          }
        } catch(err) {
          console.log(err)
        }
      } 


      Staff.remove({
        "_id": f.id
      },(err, s) => {
          if (err) {
            res.status(500).json({status: false, msg: err});
            return;
          }

          let log = new Logs();
          log.name = req.user_info.name;
          log.user = req.user_info._id;
          log.module = "staff";
          log.action = "delete";
          
          log.save((err) => {
            if (err) {
                res.status(500).json({status: false, msg: "A server error occured"});
                return;
            }
          })

          res.json({ status: true, message: "Staff successfully deleted" });
         });
    });
  });


  
  return api;
}
