'use strict'
/**
 * The entry of the variant that the automated tests drive (npm run app:build:test).
 *
 * That variant lets a debugger attach, which is how the tests reach it. So it runs with a home of its own
 * (ULD_TEST_HOME, see test-home.ts) or not at all: started in any other way it ends here, before the application
 * is loaded and before anything that belongs to the person who uses the computer was read.
 *
 * The application that people use starts with main.cjs and does not contain this file.
 */
if (process.env.ULD_TEST_HOME) {
  require('./main.cjs')
} else {
  console.error('This is the test variant of UI Live Dictionary. It only runs under the automated tests (npm run app:test:packaged).')
  require('electron').app.exit(1)
}
