const User = require("../models/User");

// Tự nhận ra tên field trong model User của nhóm (username / name / fullName)
const NAME_FIELD =
  ["username", "name", "fullName"].find((f) => User.schema.path(f)) || "username";

// Tự nhận ra giá trị role admin trong model (admin / ADMIN ...)
const ADMIN_ROLE =
  (User.schema.path("role")?.enumValues || []).find((r) => /admin/i.test(r)) ||
  "admin";

module.exports = { NAME_FIELD, ADMIN_ROLE };