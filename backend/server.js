const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();
const jtw = require('jsonwebtoken');
const port = process.env.PORT || 5000;

require('dotenv').config();

app.use(cors());
app.use(express.json());


const initializeDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        app.listen(port, () => {
            console.log(`Server is running on port: ${port}`);
        });
        console.log('Connected to MongoDB');
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
    }
};





const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});


const User = mongoose.model('User', userSchema);


initializeDB();



app.get('/', (req, res) => {
    res.send('Hello World!');
});


app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    try {
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(400).json({ error: 'Username already exists' });
        }else{
            const newUser = new User({ username, password });
            await newUser.save();
            res.status(201).json({ message: 'User registered successfully' });
        }
        
        
    } catch (error) {
        res.status(400).json({ error: 'Error registering user' });
    }
});


app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ username, password });
        if (user) {
            const token = jtw.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
            res.json({ token });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(400).json({ error: 'Error logging in' });
    }
});










