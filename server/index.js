'use strict';

const PORT = 3000;

const express = require('express'); 
// middleware modules 
 const morgan = require('morgan'); 
const cors = require('cors'); 

const { check, validationResult, } = require('express-validator'); // validation middleware

const tableDao = require('./dao-tables'); // module for accessing the films table in the DB
const userDao = require('./dao-users'); // module for accessing the user table in the DB
const { Page, Block } = require('./tables');

const app = express();
app.use(morgan('dev'));
app.use(express.json());

/** Set up and enable Cross-Origin Resource Sharing (CORS) **/
const corsOptions = {
    origin: 'http://localhost:5173',
    credentials: true,
  };
  app.use(cors(corsOptions));

  // passport 
const passport = require('passport'); 
const LocalStrategy = require('passport-local');

/** Set up authentication strategy to search in the DB a user with a matching password.
 * The user object will contain other information extracted by the method userDao.getUser (i.e., email).
 **/
passport.use(new LocalStrategy(async function verify(email, password, callback) {
    const user = await userDao.getUser(email, password)
    if(!user)
      return callback(null, false, 'Incorrect email or password');  
      
    return callback(null, user); // NOTE: user info in the session (all fields returned by userDao.getUser, i.e, email)
  }));
  
  // Serializing in the session the user object given from LocalStrategy(verify).
  passport.serializeUser(function (user, callback) { // this user is id + username + name 
    callback(null, user);
  });
  
  // Starting from the data in the session, we extract the current (logged-in) user.
  passport.deserializeUser(function (user, callback) { // this user is id + email + name 
    // if needed, we can do extra check here (e.g., double check that the user is still in the database, etc.)
    // e.g.: return userDao.getUserById(id).then(user => callback(null, user)).catch(err => callback(err, null));
  
    return callback(null, user); // this will be available in req.user
  });
  
  const session = require('express-session');
  
  app.use(session({
    secret: "shhhhh... it's a secret!",
    resave: false,
    saveUninitialized: false,
  }));
  app.use(passport.authenticate('session'));
  
  
  /** Defining authentication verification middleware **/
  const isLoggedIn = (req, res, next) => {
    if(req.isAuthenticated()) {
      return next();
    }
    return res.status(401).json({error: 'Not authorized'});
  }

  /*** Utility Functions ***/

// This function is used to format express-validator errors as strings
const errorFormatter = ({ location, msg, param, value, nestedErrors }) => {
    return `${location}[${param}]: ${msg}`;
};

/*  TITLE APIs  */
app.get('/api/title', (req, res) => {
  tableDao.getTitle()
    .then(title => res.json(title))
    .catch((err) => res.status(500).json(err)); // always return a json and an error message
});

app.put('/api/title',
  isLoggedIn,
  async (req, res) => {
    // Is there any validation error?
    const errors = validationResult(req).formatWith(errorFormatter); // format error message
    if (!errors.isEmpty()) {
      return res.status(422).json({ error: errors.array().join(", ") }); // error message is a single string with all error joined together
    }
    const title = req.body.title;

    try {
      const result = await tableDao.updateTitle(title);
      if (result.error)
        res.status(404).json(result);
      else
        res.json(result); 
    } catch (err) {
      res.status(503).json({ error: `Database error during the update of title: ${err}` });
    }
  }
);


/* USER APIs */

// POST /api/sessions 
// This route is used for performing login.
app.post('/api/sessions', function(req, res, next) {
    passport.authenticate('local', (err, user, info) => { 
      if (err)
        return next(err);
        if (!user) {
          // display wrong login messages
          return res.status(401).json({ error: info});
        }
        // success, perform the login and extablish a login session
        req.login(user, (err) => {
          if (err)
            return next(err);
          
          // req.user contains the authenticated user, we send all the user info back
          // this is coming from userDao.getUser() in LocalStratecy Verify Fn
          return res.json(req.user);
        });
    })(req, res, next);
  });
  
  // GET /api/sessions/current
  // This route checks whether the user is logged in or not.
  app.get('/api/sessions/current', (req, res) => {
    if(req.isAuthenticated()) {
      res.status(200).json(req.user);}
    else
      res.status(401).json({error: 'Not authenticated'});
  });
  
  app.get('/api/users', async (req, res) => {
    try {
      const result = await userDao.getUsers();
      if (result.error)
        res.status(404).json(result);
      else
        res.json(result);
    } catch (err) {
      res.status(500).end();
    }
  });

  // DELETE /api/session/current
  // This route is used for loggin out the current user.
  app.delete('/api/sessions/current', (req, res) => {
    req.logout(() => {
      res.status(200).json({});
    });
  });  


/* Pages APIs */
app.get('/api/pages',
//  isLoggedIn,
  (req, res) => {
    tableDao.listPages()
      .then(pages => res.json(pages))
      .catch((err) => res.status(500).json(err)); // always return a json and an error message
  }
);

app.get('/api/pages/:pid',
  //isLoggedIn,
  [ check('pid').isInt({min: 1}) ],    // check: is the pid a positive integer?
  async (req, res) => {
    try {
      const result = await tableDao.getPage(req.params.pid);
      if (result.error)
        res.status(404).json(result);
      else
        res.json(result);
    } catch (err) {
      res.status(500).end();
    }
  }
);

app.post('/api/pages',
  isLoggedIn,
  [
    check('pid').isInt({min: 1}),
    check('title').isLength({min: 1, max:160}),
    check('email').isEmail(),
    // only date (first ten chars) and valid ISO
    check('creationDate').isLength({min: 10, max: 10}).isISO8601({strict: true}).optional({checkFalsy: true}),
    //check('publicationDate').optional().isLength({min: 0, max: 10}).isISO8601({strict: true}).optional({checkFalsy: true})
  ],
  async (req, res) => {
    // Is there any validation error?
    const errors = validationResult(req).formatWith(errorFormatter); // format error message
    if (!errors.isEmpty()) {
      return res.status(422).json({ error: errors.array().join(", ") }); // error message is a single string with all error joined together
    }

    const page = new Page(
        req.body.pid,
        req.body.title,
        req.body.email,
        req.body.creationDate,
        req.body.publicationDate
        );

    try {
      const result = await tableDao.createPage(page); // NOTE: createPage returns the new created object
      res.json(result);
    } catch (err) {
      res.status(503).json({ error: `Database error during the creation of new page: ${err}` }); 
    }
  }
);

app.put('/api/pages/:pid',
  isLoggedIn,
  [
    check('pid').isInt({min: 1}),
    check('title').isLength({min: 1, max:160}),
    check('email').isEmail(),
    // only date (first ten chars) and valid ISO
    check('creationDate').isLength({min: 10, max: 10}).isISO8601({strict: true}).optional({checkFalsy: true}),
    //check('publicationDate').optional().isLength({min: 0, max: 10}).isISO8601({strict: true}).optional({checkFalsy: true})
  ],
  async (req, res) => {
    // Is there any validation error?
    const errors = validationResult(req).formatWith(errorFormatter); // format error message
    if (!errors.isEmpty()) {
      console.log(errors)
      return res.status(422).json({ error: errors.array().join(", ") }); // error message is a single string with all error joined together
    }
    // Is the id in the body equal to the id in the url?
    if (req.body.pid !== Number(req.params.pid)) {
      return res.status(422).json({ error: 'URL and body id mismatch' });
    }

    const page = new Page(
        req.body.pid,
        req.body.title,
        req.body.email,
        req.body.creationDate,
        req.body.publicationDate
    );

    try {
      const result = await tableDao.updatePage(page, req.params.pid);
      if (result.error)
        res.status(404).json(result);
      else
        res.json(result); 
    } catch (err) {
      res.status(503).json({ error: `Database error during the update of page ${req.params.pid}: ${err}` });
    }
  }
);

app.delete('/api/pages/:pid',
  isLoggedIn,
  [check('pid').isInt({min: 1})],
  async (req, res) => {
    try {
      const result = await tableDao.deletePage(req.params.pid);
      if (result == null)
        return res.status(200).json({}); 
      else
        return res.status(404).json(result);
    } catch (err) {
      res.status(503).json({ error: `Database error during the deletion of page ${req.params.pid}: ${err} ` });
    }
  }
);


/* Blocks APIs */

app.get('/api/pages/:pid/blocks', 
    //isLoggedIn,
    [ check('pid').isInt({min: 1}) ],    // check: is the pid a positive integer?
    async (req, res) => {
    const pid = req.params.pid;
    try {
        const blocks = await tableDao.listBlocksByPid(pid);
        res.json(blocks);
    } catch (error) {
        res.status(500).send(error.message);
    }
});

app.post('/api/pages/:pid/blocks', 
    isLoggedIn, 
    async (req, res) => {
    
    if (req.body.pid !== Number(req.params.pid) ) {
        return res.status(422).json({ error: 'URL and body pid mismatch' });
    }
    const bodyblock = req.body;
    const block = new Block(bodyblock.bid, bodyblock.pid, bodyblock.type, bodyblock.content, bodyblock.position);

    try {
        let createdBlock = await tableDao.createBlock(block);
        res.send(String(createdBlock.bid));
    } catch (error) {
      console.log(error.message)
        res.status(500).send(error.message);
    }
});

app.put('/api/pages/:pid/blocks/:bid',
  isLoggedIn,
  async (req, res) => {
    if (req.body.pid !== Number(req.params.pid) ) {
        return res.status(422).json({ error: 'URL and body pid mismatch' });
    }
    if (req.body.bid !== Number(req.params.bid) ) {
        return res.status(422).json({ error: 'URL and body bid mismatch' });
    }

    const pid = req.params.pid;
    const bid = req.params.bid;
    const bodyblock = req.body;

    const block = new Block(bid, pid, bodyblock.type, bodyblock.content, bodyblock.position);
    
    try {
        let updatedBlock = await tableDao.updateBlock(block, bid, pid);
        res.json(updatedBlock);
    } catch (error) {
        res.status(500).send(error.message);
    }
});

app.delete('/api/pages/:pid/blocks', 
    isLoggedIn,
    [ check('pid').isInt({min: 1}) ],    // check: is the pid a positive integer?
    async (req, res) => {
    const pid = Number(req.params.pid);
    try {
        await tableDao.deleteBlocksByPid(pid);
        res.end();
    } catch (error) {
        res.status(500).send(error.message);
    }
});

app.delete('/api/pages/:pid/blocks/:bid',
  isLoggedIn,
  async (req, res) => {
    const pid = req.params.pid;
    const bid = req.params.bid;

    try {
        await tableDao.deleteBlockByBidPid(bid, pid);
        res.end();
    } catch (error) {
        res.status(500).send(error.message);
    }
});

app.listen(PORT,
    () => { console.log(`Server started on http://localhost:${PORT}/`) });