import postcss from 'postcss';
import tailwindcss from '@tailwindcss/postcss';
import fs from 'fs';

const css = fs.readFileSync('app/globals.css', 'utf8');

postcss([tailwindcss({ base: process.cwd() })])
  .process(css, { from: 'app/globals.css', to: '/tmp/compiled.css' })
  .then(result => {
    fs.writeFileSync('/tmp/compiled.css', result.css);
    console.log('DONE, length:', result.css.length);
  })
  .catch(err => {
    console.error('ERROR:', err.message);
  });
