const pool = require("../config/db");


// ================= GET PROFILE =================
const getProfile = async (req, res) => {
  try {

    const userId = req.user.id;

    const userResult = await pool.query(
      "SELECT id, name, email, role FROM users WHERE id = $1",
      [userId]
    );

    if (!userResult.rows.length) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user: userResult.rows[0],
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// ================= UPDATE PROFILE =================
const updateProfile = async (req, res) => {
  try {

    const userId = req.user.id;
    const { name, email } = req.body;

    // check user exists
    const userCheck = await pool.query(
      "SELECT * FROM users WHERE id = $1",
      [userId]
    );

    if (!userCheck.rows.length) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // update fields
    const updatedUser = await pool.query(
      `UPDATE users 
       SET name = $1, email = $2
       WHERE id = $3
       RETURNING id, name, email, role`,
      [name, email, userId]
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser.rows[0],
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


module.exports = {
  getProfile,
  updateProfile
};