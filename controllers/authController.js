const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { validateRegister } = require('../validations/registerValidation');
const { generateUniqueChars } = require('../validations/utils');
const User = require('../models/User');

// Register
exports.register = async (req, res) => {
    // Validate the incoming request
    const error = await validateRegister(req.body);

    if (error) {
        return res.status(400).json({ message: error });
    }

    const { name, email, password, role } = req.body;

    // Check if the email already exists
    const emailExists = await User.findOne({ email });
    if (emailExists) {
        return res.status(400).json({ message: "Email already exists" });
    }

    // Generate an activation token
    const activationToken = generateUniqueChars(32);

    // Create a new user (with activation token)
    const user = new User({
        name, 
        email,
        password,
        role,
        activationToken, // Store the activation token
    });

    // Save the user to the database
    await user.save();

    // Respond with a success message and the user data
    res.status(201).json({ message: 'User Registered', user });
};




// Login
exports.login = async (req, res) => {
    const { email, password } = req.body;
    try {
     
      const user = await User.findOne({ email });
      
      if (!user) {
        return res.status(400).json({ error: 'Invalid email' });
      }
  
      if(!(await user.matchPassword(password))){
        return res.status(400).json({ error: 'invalid email or password' });
  
      }
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
      res.cookie('accessToken', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV =='production'
    });
      res.json({message: "Login Sucessful"}); 
    } catch (error) {
      console.log(error);
      res.status(400).json({ error: error.message }); 
    }
};

// Logout 
exports.logout = async (req, res) => {
    try {
      const user = await User.findById(req.user.userId);
  
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      res.json({ message: 'User logged out successfully' });
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  };  
