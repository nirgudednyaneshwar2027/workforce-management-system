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
  const refreshToken = req.cookies?.refreshToken;

  try {
    // 1. Check refresh token cookie
    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token not found. Please login again.",
      });
    }

    // 2. Verify refresh JWT
    let decoded;

    try {
      decoded = jwt.verifyJwtRefreshToken(refreshToken);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token. Please login again.",
      });
    }

    // 3. Find active refresh tokens for this user
    const storedTokens = await RefreshToken.findAll({
      where: {
        user_id: decoded.id,
        revoked_at: null,
      },
    });

    // 4. Match browser token with stored bcrypt hash
    let matchedToken = null;

    for (const storedToken of storedTokens) {
      const isValid = await bcrypt.compare(
        refreshToken,
        storedToken.token_hash
      );

      if (isValid) {
        matchedToken = storedToken;
        break;
      }
    }

    // 5. Reject if no matching active token
    if (!matchedToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token revoked or not found. Please login again.",
      });
    }

    // 6. Check database expiry
    if (new Date(matchedToken.expires_at) <= new Date()) {
      await matchedToken.destroy();

      return res.status(401).json({
        success: false,
        message: "Refresh token expired. Please login again.",
      });
    }

    // 7. Find user
    const user = await User.findByPk(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found. Please login again.",
      });
    }

    // 8. Generate new access token
    const accessToken = jwt.generateJwtAccessToken(user);

    // 9. Return new token and user information
    return res.status(200).json({
      success: true,
      message: "Access token refreshed successfully",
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


const logout = async (req, res, next) => {
  const refreshToken = req.cookies?.refreshToken;

  try {
    if (refreshToken) {
      try {
        // 1. Verify refresh token
        const decoded = jwt.verifyJwtRefreshToken(refreshToken);

        // 2. Find user's active refresh tokens
        const storedTokens = await RefreshToken.findAll({
          where: {
            user_id: decoded.id,
            revoked_at: null,
          },
        });

        // 3. Find matching token hash
        for (const storedToken of storedTokens) {
          const isValid = await bcrypt.compare(
            refreshToken,
            storedToken.token_hash
          );

          if (isValid) {
            // 4. Revoke refresh token
            storedToken.revoked_at = new Date();
            await storedToken.save();
            break;
          }
        }
      } catch (error) {
        // Invalid or expired refresh token.
        // We will still clear the browser cookie.
      }
    }

    // 5. Clear HttpOnly cookie
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    next(error);
  }
};
module.exports = {
  login,
  refresh,
  logout,
};
