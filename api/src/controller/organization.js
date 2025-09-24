import mongoose from "mongoose";
import { Router } from "express";
import Organization from "../model/organization";
import Logs from "../model/log";
import { generateAccessToken, respond, authenticate } from "../middleware/authmiddleware";
import { adminAuthorization, userAuthentication, superadminAuthorization } from "../middleware/adminAuth";
import { makeid } from "../helpers/auth";
const mkdirp = require('async-mkdirp');
const multer = require('multer');
import FormData from 'formdata-node';
var multer_upload = require("../config/multer.config");



const fs = require('fs');
const path = require('path');


const DATA = [8352532076,869003611,8523030401,1347068466,7583828244,6099675281,8952824749,1237637283,8647932000,5462432248,3071270102,612480393,26959486,7375429514,2085529012,1156682466,649988914,825030916,571836285,3351482518,3499556794,999251706,5284874175,2492023264,705931981,8329390254,3301020356,8381464887,3709661797,5085566092,6974217213,9686753486,9695985007,4182945960,5627770439,1597851309,8601776831,2129432868,3769689250,9010158408,2763180437,7576191881,4977265560,790458520,189499182,7737492132,4824065835,3363076353,1293444692,5557991235,6705359244,5226007254,5964073794,5682955441,4338808538,2391763643,4335081861,1448790388,3200694444,30360763,6167268515,9035782192,9050613181,6127595437,1074764871,4478540573,6572886414,1680395538,1705739093,8013489011,2247630204,9415857818,4226921372,813316749,7369769534,550837099,9381428075,4159944748,7516895953,2361862168,6265953018,7284158647,6911402545,2647103413,3359297099,6307958026,9933250001,5158750839,4840048560,8381533816,9983591227,713039913,7624919633,2234567293,3982939273,9246713745,3942979489,7999409756,8627427169,280296911,2228184803,7555547949,5322888420,1285678641,7657561808,7566886122,4713857756,3573757272,4249346625,5651551071,1435507354,426225359,3770538936,1629690248,1111531655,4025564579,8001864812,8364019980,2473386701,6482596755,9964603659,2047077932,4606063061,6950701403,9526599906,2198540542,7305937338,8263608593,2662715978,3006021362,8982640417,4599760607,3594531772,8369694946,4644479736,5435036624,1392441831,469559005,6288616133,5175850580,7737176281,4926402851,1230084484,1251350946,5070585901,8264592226,3188695926,89437368,4193285968,679617489,289739954,2793660544,3702011249,8391402734,3747275881,3127333937,9407457110,7897327444,4655608301,133151703,3450327125,5278332066,8805433801,1006032822,6483828264,2547637210,7998577543,4752244895,3579056184,6613127643,6191273242,9565934855,4158691172,7029321405,7468084575,6399894576,4221829702,9221686292,3896533119,1859980376,4920847647,1952484118,9818792005,3120123769,1824069741,3212723971,5579357084,3510959768,9292664802,7212375461,2991097094,2874054600,3442182696,9358571765,5400916626,9714796084,5678758489,2864997538,557250783,8355361908];


export default ({ config, db }) => {
  let api = Router();

  api.get('/', (req, res) => {
    Organization.findOne({}, (err, org) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
        res.status(200).send({status: true, data: org});
    })
    //.sort("-date");
  });


  api.post('/', async (req, res) => {
    var logo_image = "";
    var link = 'uploads/logo';
    var image_rand_name = makeid()+'.png';
    var product_link = link+'/'+image_rand_name;
    var full_logo_link = process.env.URL+product_link;

    Organization.findOne({}, async (err, org) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
      if(org) {
        res.json({status: false, msg: "An organization has already been added"});
        return;
      }


      if (req.files) {
        await mkdirp( './'+link);
        await req.files.logo.mv('./'+link+'/'+image_rand_name, function(err) {
          if (err) { 
            full_logo_link = "";
          }
          logo_image = process.env.URL+product_link;
        });
      } else {
        res.json({status: false, msg: "Kindly upload your organization logo"});
        return;
      }

      

   
      let newOrg = new Organization();
      newOrg.name = req.body.name;
      newOrg.logo = full_logo_link;
      newOrg.color = req.body.color;
      newOrg.address = req.body.address;

      newOrg.save((err, s) => {
        if (err) {
            res.status(500).json({status: false, msg: "A server error occured"});
            return;
        }

        res.status(200).send({status: true, msg: `Organization has been added`});
  
      })

      
      
    });
  });





  api.put('/', userAuthentication, async (req, res) => {
    var logo_image = "";
    var link = 'uploads/logo';
    var image_rand_name = makeid()+'.png';
    var product_link = link+'/'+image_rand_name;
    var full_logo_link = process.env.URL+product_link;

    Organization.findOne({}, async (err, org) => {
      if (err) {
        res.status(500).json({status: false, msg: "A server error occured"});
        return;
      }
      if(org) {
        if (req.files) {
          // delete existing file
          var existing_logo = org.logo;
          existing_logo = existing_logo.replace(process.env.URL,'');
          try {
            if (fs.existsSync(existing_logo)) {
              fs.unlinkSync(existing_logo)
            }
          } catch(err) {
            console.log(err)
          }
         
          await mkdirp( './'+link);
          await req.files.logo.mv('./'+link+'/'+image_rand_name, function(err) {
              if (err) { 
                full_logo_link = "";
              }
              logo_image = process.env.URL+product_link;
          });
        } else {
          full_logo_link = org.logo;
        }
  
          let newOrg = new Organization();
          org.name = req.body.name;
          org.logo = full_logo_link;
          org.color = req.body.color;
          org.address = req.body.address;

          org.save((err, s) => {
            if (err) {
                res.status(500).json({status: false, msg: "A server error occured"});
                return;
            }
            
            let log = new Logs();
            log.name = req.user_info.name;
            log.user = req.user_info._id;
            log.module = "organization";
            log.action = "edit";
            
            log.save((err) => {
              if (err) {
                  res.status(500).json({status: false, msg: "A server error occured"});
                  return;
              }
            })

            res.status(200).send({status: true, msg: `Organization has been editted`});
      
          })


      }
      
    });
  });




  api.post('/turnover', adminAuthorization, (req, res) => {
   
    var year = req.body.year;
    var turnover = req.body.turnover;
    
    var newTurns = [];
    Organization.findOne({}, (err, org) => {
      if (err) {
          if (err.name == "CastError") {
            res.status(403).json({status: false, msg: 'Invalid data!'});
          } else {
            res.status(403).json({status: false, msg: err});
          }
        return;
      }
      
      org.turnOvers = req.body.turnover;
      org.currency = req.body.currency ?  req.body.currency : 'naira' ;
      
      org.save((err) => {
        if (err) {
          res.status(500).json({status: false, msg: "A server error occured"});
        }

        let log = new Logs();
        log.name = req.user_info.name;
        log.user = req.user_info._id;
        log.module = "organization turnover";
        log.action = "edit";
        
        log.save((err) => {
          if (err) {
              res.status(500).json({status: false, msg: "A server error occured"});
              return;
          }
        })


        res.json({status: true, msg: "Success"});
  
      })
    });
  });




  api.get('/:id', userAuthentication, (req, res) => {
    Organization.findById(req.params.id, (err, org) => {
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



  api.post('/activate', (req, res) => {
    var code = Number(req.body.key);
    if (DATA.includes(code)) {
        // DATA.pop(code);
        DATA.splice(DATA.indexOf(code), 1);
        // Organization.findOne({}, (err, org) => {
        //   if (org) {
        //     org.activated = true;
        //     org.save((err) => {
        //       if (err) {
        //         res.status(403).json({status: false, msg: 'Invalid data!'});
        //       } 
              res.status(200).send({status: true, msg: "Activated"});
            // })
        //   }
        // })
    } else {
        res.status(200).send({status: false, msg: "Invalid Activation Code"});
    }
  });



  api.delete('/', superadminAuthorization, (req, res) => {
    Organization.findOne({}, (err, org) => {
      if (err) {
        res.status(500).send(err);
        return;
      }
      if (org === null) {
        res.status(404).json({status: false, msg: "Organization not found"});
        return;
      }
      Organization.remove({
        "_id": org.id
      },(err, org) => {
          if (err) {
            res.status(500).json({status: false, msg: err});
            return;
          }
          res.json({ status: true, message: "Organization successfully deleted", data: cards });
         });
    });
  });


  
  return api;
}
