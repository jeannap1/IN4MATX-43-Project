// Entry point: just binds the app to a port. The app itself lives in app.js
// so the test suite can import it without listening.
const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`GoingOutside server running at http://localhost:${PORT}`);
});
