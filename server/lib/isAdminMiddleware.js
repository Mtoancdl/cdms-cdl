module.exports = function isAdminMiddleware(req, res, next) {
    if (req.user && req.user.role === 'admin') {
        next(); 
    } else {
        res.status(403).json({ message: 'Forbidden: You do not have the necessary rights.' });
    }
};