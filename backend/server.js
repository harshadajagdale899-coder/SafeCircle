const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const cors = require('cors');

const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const jwt = require('jsonwebtoken');
const middleware = require('./middleware/auth');
const TrustedContact = require('./models/TrustedContact');
const SOS = require('./models/SOS');
const notificationService = require('./services/notificationsService');

dotenv.config({ path: './.env' });

const app = express();

const PORT = 5000;

app.use(express.json());
app.use(
  cors({
    origin: 'http://localhost:5173',
  }),
);

/**---------------------------------------------------------------------------- */

//Route
app.get('/api/health', (req, res) => {
  res.send('SafeCircle Application......');
});

//Registration Route
app.post('/api/auth/register', async (req, res) => {
  try {
    const user = await User.create(req.body);
    const userObj = user.toObject();
    delete userObj.password;

    res.status(200).json({
      status: 'Success',
      data: userObj,
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message,
    });
  }
});

//Login Route
app.post('/api/auth/login', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.status(404).json({
        status: 'Fail',
        message: 'Email not Found.',
      });
    }

    if (!(await user.checkPassword(req.body.password))) {
      return res.status(404).json({
        status: 'Fail',
        message: 'Wrong Password',
      });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: '90d',
    });

    res.status(201).json({
      status: 'Success',
      message: 'Login SuccessFully.',
      token: token,
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message,
    });
  }
});

//Get user Route
app.get('/api/users/me', middleware.protectedRoutes, async (req, res) => {
  try {
    const user = await User.findById(req._id);
    const userObj = user.toObject();
    delete userObj.password;
    res.status(200).json({
      status: 'success',
      data: userObj,
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message,
    });
  }
});

//Update user route

app.patch('/api/users/me', middleware.protectedRoutes, async (req, res) => {
  try {
    console.log(req.body);
    const user = await User.findByIdAndUpdate(
      req._id,
      {
        name: req.body.name,
        email: req.body.email,
      },
      {
        new: true,
      },
    );

    const userObj = user.toObject();
    delete userObj.password;

    res.status(200).json({
      status: 'success',
      data: userObj,
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message,
    });
  }
});

// <-------------------TRUSTED CONTACTS ROUTE------------------------------------>

// ---------------- TRUSTED CONTACT ROUTES ----------------

// Create a trusted contact
app.post(
  '/api/trusted-contacts',
  middleware.protectedRoutes,
  async (req, res) => {
    try {
      const trustedContact = await TrustedContact.create({
        userId: req._id,
        name: req.body.name,
        phoneNo: req.body.phoneNo,
        relation: req.body.relation,
        priority: req.body.priority,
        address: req.body.address,
      });

      res.status(201).json({
        status: 'success',
        data: trustedContact,
      });
    } catch (err) {
      res.status(400).json({
        status: 'fail',
        message: err.message,
      });
    }
  },
);

// Get all trusted contacts
app.get(
  '/api/trusted-contacts',
  middleware.protectedRoutes,
  async (req, res) => {
    try {
      const trustedContacts = await TrustedContact.find({
        userId: req._id,
      }).sort({ priority: 1 });

      res.status(200).json({
        status: 'success',
        data: trustedContacts,
      });
    } catch (err) {
      res.status(400).json({
        status: 'fail',
        message: err.message,
      });
    }
  },
);

// Get a specific trusted contact
app.get(
  '/api/trusted-contacts/:id',
  middleware.protectedRoutes,
  async (req, res) => {
    try {
      const trustedContact = await TrustedContact.findOne({
        userId: req._id,
        _id: req.params.id,
      });

      if (!trustedContact) {
        return res.status(404).json({
          status: 'fail',
          message: 'Contact not found.',
        });
      }

      res.status(200).json({
        status: 'success',
        data: trustedContact,
      });
    } catch (err) {
      res.status(400).json({
        status: 'fail',
        message: err.message,
      });
    }
  },
);

// Update a trusted contact
app.patch(
  '/api/trusted-contacts/:id',
  middleware.protectedRoutes,
  async (req, res) => {
    try {
      const trustedContact = await TrustedContact.findOneAndUpdate(
        {
          userId: req._id,
          _id: req.params.id,
        },
        req.body,
        {
          new: true,
          runValidators: true,
        },
      );

      if (!trustedContact) {
        return res.status(404).json({
          status: 'fail',
          message: 'Contact not found.',
        });
      }

      res.status(200).json({
        status: 'success',
        data: trustedContact,
      });
    } catch (err) {
      res.status(400).json({
        status: 'fail',
        message: err.message,
      });
    }
  },
);

// Delete a trusted contact
app.delete(
  '/api/trusted-contacts/:id',
  middleware.protectedRoutes,
  async (req, res) => {
    try {
      const trustedContact = await TrustedContact.findOneAndDelete({
        userId: req._id,
        _id: req.params.id,
      });

      if (!trustedContact) {
        return res.status(404).json({
          status: 'fail',
          message: 'Contact not found.',
        });
      }

      res.status(200).json({
        status: 'success',
        message: 'Contact deleted successfully.',
      });
    } catch (err) {
      res.status(400).json({
        status: 'fail',
        message: err.message,
      });
    }
  },
);

// <----------------------------SOS routes --------------------------------------->

app.post('/api/sos', middleware.protectedRoutes, async (req, res) => {
  try {
    const sos = await SOS.create({
      userId: req._id,
      latitude: req.body.latitude,
      longitude: req.body.longitude,
      status: 'Started',
    });
    res.status(201).json({
      status: 'success',
      data: sos,
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message,
    });
  }
});

//Get SOS history

app.get('/api/sos', middleware.protectedRoutes, async (req, res) => {
  try {
    const sos = await SOS.find({ userId: req._id });
    res.status(200).json({
      status: 'success',
      data: sos,
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message,
    });
  }
});

//get a specific SOS history

app.get('/api/sos/:id', middleware.protectedRoutes, async (req, res) => {
  try {
    const sos = await SOS.findOne({
      userId: req._id,
      _id: req.params.id,
    });
    res.status(200).json({
      status: 'success',
      data: sos,
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message,
    });
  }
});

//Upadate the SOS status
app.patch('/api/sos/:id', middleware.protectedRoutes, async (req, res) => {
  try {
    const sos = await SOS.findOneAndUpdate(
      {
        userId: req._id,
        _id: req.params.id,
      },
      {
        status: 'Completed',
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!sos) {
      return res.status(404).json({
        status: 'fail',
        message: 'SOS not found.',
      });
    }

    res.status(200).json({
      status: 'success',
      data: sos,
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message,
    });
  }
});

/** SOS TO Trusted Contacts */

app.post(
  '/api/sos/:id/notify',
  middleware.protectedRoutes,
  async (req, res) => {
    try {
      const sos = await SOS.findOne({
        userId: req._id,
        _id: req.params.id,
      });

      if (!sos) {
        return res.status(404).json({
          status: 'fail',
          message: 'SOS is  invalid.',
        });
      }

      const trustedContact = await TrustedContact.find({ userId: req._id });
      const user = await User.findOne({ _id: req._id });
      for (const contact of trustedContact) {
        const message = notificationService.emergencyMessage(
          user.name,
          sos.latitude,
          sos.longitude,
          sos.createdAt,
        );

        await notificationService.sendSms(contact.phoneNo, message);
      }

      res.status(200).json({
        status: 'Success',
        data: {
          UserId: req._id,
          sos,
          trustedContact,
        },
      });
    } catch (err) {
      res.status(400).json({
        status: 'fail',
        message: err.message,
      });
    }
  },
);

/*---------------------------------------------------------------------------*/

//Database connection.
const DB = process.env.DATABASE_CONNECTION_STR.replace(
  '<PASSWORD>',
  process.env.PASSWORD,
);
mongoose
  .connect(DB)
  .then(() => {
    console.log('Database connection is Successful....');
  })
  .catch((err) => {
    console.log(`Database connection Failed \n Error: ${err.message}`);
  });

//my server
app.listen(PORT, () => {
  console.log(`SafeCircle running on port ${PORT}.`);
});
