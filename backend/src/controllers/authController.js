const User = require("../models/User");
const RefreshToken = require("../models/RefreshToken");
const bcrypt = require("bcrypt");
const jwt = require("../config/jwtconfig");

// LOGIN
const login = async (req, res, next) => {
  console.log("Reach at backend");
  console.log("Request Body:", req.body);
  console.log("Content Type:", req.headers["content-type"]);
  const payload = req.body || {};
  console.log(payload.email);
  console.log(payload.password);
  try {
    // 1. Validate input
    if (!payload.email || !payload.password) {
      const error = new Error("Please enter both email and password");
      error.statusCode = 400;
      return next(error);
    }

    // 2. Find user
    const user = await User.findOne({
      where: {
        email: payload.email,
      },
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // 3. Compare password
    const isPasswordValid = await bcrypt.compare(
      payload.password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // 4. Generate tokens
    const accessToken = jwt.generateJwtAccessToken(user);
    const refreshToken = jwt.generateJwtRefreshToken(user);

    // 5. Hash refresh token
    const tokenHash = await bcrypt.hash(refreshToken, 10);

    // 6. Calculate refresh token expiry
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // 7. Save refresh token hash in database
    await RefreshToken.create({
      user_id: user.id,
      token_hash: tokenHash,
      expires_at: expiresAt,
    });

    // 8. Send refresh token as HttpOnly cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // 9. Send response
    return res.status(200).json({
      success: true,
      message: "Login successful",
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

const refresh = async (req, res, next) => {
  const refreshToken = req.cookies.refreshToken;

  try {
    // 1. Check refresh token
    if (!refreshToken) {
      const error = new Error("Refresh token not found");
      error.statusCode = 401;
      return next(error);
    }

    // 2. Verify JWT refresh token
    const decoded = jwt.verifyJwtRefreshToken(refreshToken);

    // 3. Find user's stored refresh tokens
    const storedTokens = await RefreshToken.findAll({
      where: {
        user_id: decoded.id,
      },
    });

    // 4. Compare refresh token with stored hash
    let validToken = null;

    for (const storedToken of storedTokens) {
      const isValid = await bcrypt.compare(
        refreshToken,
        storedToken.token_hash
      );

      if (isValid) {
        validToken = storedToken;
        break;
      }
    }

    if (!validToken) {
      const error = new Error("Invalid refresh token");
      error.statusCode = 401;
      return next(error);
    }

    // 5. Check token expiry
    if (new Date(validToken.expires_at) < new Date()) {
      await validToken.destroy();

      const error = new Error("Refresh token expired");
      error.statusCode = 401;
      return next(error);
    }

    // 6. Generate new access token
    const accessToken = jwt.generateJwtAccessToken({
      id: decoded.id,
      email: decoded.email,
    });

    // 7. Return new access token
    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  refresh,
};
