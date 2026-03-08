const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Define controllers here
const testController = (req, res) => {
    res.json({ message: 'Auth controller active' });
};

const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if user already exists
        const userExists = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ message: 'User already exists', success: false });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Insert new user into database
        // Default role is 'user' if not provided or if it's an unrecognized value
        let userRole = req.body.role;
        if (userRole !== 'admin') {
            userRole = 'user';
        }

        const result = await db.query(
            'INSERT INTO users (full_name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, full_name, email, role',
            [name, email, passwordHash, userRole]
        );

        res.status(201).json({
            message: `${userRole.charAt(0).toUpperCase() + userRole.slice(1)} signed up successfully`,
            success: true,
            user: result.rows[0]
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ message: 'Server error during signup', success: false });
    }
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (result.rows.length === 0) {
            return res.status(400).json({ message: 'Invalid credentials', success: false });
        }

        const user = result.rows[0];

        // Verify password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials', success: false });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'secret123',
            { expiresIn: '1d' }
        );

        // Log the login into history
        try {
            const ip = req.headers['x-forwarded-for'] || req.ip || req.connection.remoteAddress || 'unknown';
            const userAgent = req.headers['user-agent'] || 'unknown';

            // Clean IP address if it contains multiple (e.g. from proxy)
            const cleanIp = ip.split(',')[0].trim().substring(0, 45);

            await db.query(
                'INSERT INTO login_history (user_id, ip_address, user_agent) VALUES ($1, $2, $3)',
                [user.id, cleanIp, userAgent]
            );
        } catch (logError) {
            console.error('Error logging login history:', logError);
        }

        res.json({
            message: 'Login successful',
            success: true,
            token,
            user: { id: user.id, name: user.full_name, email: user.email, role: user.role }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login', success: false });
    }
}

module.exports = {
    testController,
    signup,
    login
};
