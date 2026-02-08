module.exports = (func) => (req, res, next) => {
  console.log("NEXT TYPE:", typeof next);
  Promise.resolve(func(req, res, next)).catch(next);
};
