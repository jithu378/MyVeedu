const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if(!authHeader || !authHeader.startsWith("Bearer ")){
        let error = new Error("Authorization token is missing");
        error.statusCode = 401;
        return next(error);
    }

    const token = authHeader.split(" ")[1];

    if(!token){
        let error = new Error("Bearer token is missing");
        error.statusCode = 401;
        return next(error);
    }

    jwt.verify(
        token,
        process.env.ACCESS_TOKEN,
        (err,decoded) => {
            if(err){
                let error = new Error("Invalid or expired token");
                error.statusCode = 401;
                return next(error);
            }

            if (decoded.tokenType !== "access") {
                let error = new Error("Invalid token type");
                error.statusCode = 401;
                return next(error);
            }

            if(!decoded.userId ==="user" || !decoded.role){
                let error = new Error("Invalid token payload")
                error.statusCode = 401;
                return next(error);
            }

            if(decoded.role !== "customer" && decoded.role !== "professional"){
                let error = new Error("Invalid user role");
                error.statusCode = 401;
                return next(error);
            }

            req.user = decoded;
            next();
        }
    )
}
module.exports = authMiddleware;