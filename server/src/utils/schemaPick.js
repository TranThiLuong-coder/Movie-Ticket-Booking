const pick = (Model, candidates, fallback = null) =>
  candidates.find((p) => Model.schema.path(p)) || fallback;

module.exports = { pick };