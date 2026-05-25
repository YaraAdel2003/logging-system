const jwt = require("jsonwebtoken");

// الـ function دي بتشتغل قبل أي route محتاج login
module.exports = (req, res, next) => {
  // بنجيب الـ token من الـ cookie
  const token = req.cookies?.token;

  // لو مفيش token → مش مسموح
  if (!token) {
    return res.status(401).json({ message: "Please login first" });
  }

  try {
    // بنتحقق إن الـ token صح وبنطلع منه الـ developer id
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.developer = decoded; // بنحطه في الـ request عشان أي route يقدر يستخدمه
    next(); // كمّل للـ route الأصلي
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};
