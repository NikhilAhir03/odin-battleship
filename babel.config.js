// Lets Jest understand import/export syntax
module.exports = {
  presets: [["@babel/preset-env", { targets: { node: "current" } }]],
};
